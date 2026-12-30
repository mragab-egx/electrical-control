/**
 * Equipment library — motors and drives.
 */

export const MOTION_EQUIPMENT = [
  {
    id: 'motor',
    code: 'M',
    group: 'motion',
    symbol: 'motor',
    name: { ar: 'الموتور ثلاثي الفاز', en: 'Three-phase motor' },
    tag: { ar: 'محرك حثي 3 فاز', en: 'Three-phase induction motor' },
    role: {
      ar: 'محرك حثي بياخد 3 فاز ويدور بسرعة قريبة من السرعة المتزامنة (120 × التردد ÷ عدد الأقطاب). في الونش بيدير الرفع والحركة والجانتری، وغالبًا مع درايف أو ستار-دلتا.',
      en: 'An induction motor takes three phases and runs just below synchronous speed (120 × frequency ÷ poles). On a crane it drives hoist, travel and gantry, usually through a drive or star-delta.'
    },
    work: {
      ar: 'لوحة الموتور هي المرجع: التوصيل (نجمي/مثلثي) والتيار والخدمة (S1 أو S3). أي إعادة توصيل لازم تطابق اللوحة والجهد، مش لون السلك.',
      en: 'The nameplate is the reference: connection (star/delta), current and duty (S1 or S3). Any reconnection must match the plate and the supply, not the wire colour.'
    },
    terminals: [
      { pin: 'U1 · V1 · W1', ar: 'أطراف الملفات الثلاثة — تغذية القوى', en: 'The three winding ends — power feed' },
      { pin: 'U2 · V2 · W2', ar: 'الأطراف التانية — النجمي بيقصرهم، والمثلثي بيوصلهم طولي', en: 'The other ends — star shorts them, delta links them end to end' },
      { pin: 'PE', ar: 'أرضي جسم الموتور', en: 'Frame earth' },
      { pin: 'TH / PTC', ar: 'حساس حرارة داخل الملف (لو موجود) — بيروح للدرايف أو للـ PLC', en: 'Winding thermistor if fitted — wired to the drive or PLC' }
    ],
    ratings: [
      { label: { ar: 'الجهد والتردد', en: 'Voltage & frequency' }, value: '380–415V · 50Hz', note: { ar: 'اتأكد من اللوحة: 230Δ/400Y شائع', en: 'Read the plate: 230Δ/400Y is common' } },
      { label: { ar: 'معامل القدرة', en: 'Power factor' }, value: '0.80 – 0.88', note: { ar: 'بيقل مع الحمل الخفيف', en: 'Falls at light load' } },
      { label: { ar: 'الانزلاق', en: 'Slip' }, value: '2% – 5%', note: { ar: 'السرعة الفعلية أقل من المتزامنة', en: 'Actual speed is below synchronous' } },
      { label: { ar: 'تيار البدء المباشر', en: 'DOL starting current' }, value: '5 – 8 × In', note: { ar: 'عشان كده بنستخدم ستار-دلتا أو درايف', en: 'Which is why star-delta or a drive is used' } },
      { label: { ar: 'فئة العزل', en: 'Insulation class' }, value: 'F أو H', note: { ar: 'الحرارة المسموحة حسب الفئة', en: 'Permitted temperature follows the class' } },
      { label: { ar: 'نوع الخدمة', en: 'Duty' }, value: 'S1 / S3', note: { ar: 'الونش غالبًا S3 أو S4 متقطع', en: 'Cranes are usually S3 or S4 intermittent' } }
    ],
    params: [
      { name: 'Connection', label: { ar: 'التوصيل', en: 'Connection' }, typical: 'نجمي على 400V', note: { ar: 'مثلثي على 400V بيحرق الملف', en: 'Delta on 400V burns the winding' } },
      { name: 'In', label: { ar: 'التيار المقنن', en: 'Rated current' }, typical: 'من اللوحة', note: { ar: 'هو أساس ضبط الأوفرلود', en: 'This is what the overload is set to' } },
      { name: 'Speed', label: { ar: 'السرعة', en: 'Speed' }, typical: '1500 دورة تقريبًا لـ 4 أقطاب', note: { ar: 'السرعة المتزامنة = 120×f÷p', en: 'Synchronous speed = 120×f÷p' } },
      { name: 'IR', label: { ar: 'مقاومة العزل', en: 'Insulation resistance' }, typical: '> 1 MΩ', note: { ar: 'ميجر 500V بين الملفات والأرضي', en: '500V megger between windings and earth' } }
    ],
    faults: [
      { name: { ar: 'بيطن ومش بيدور', en: 'Hums and will not turn' }, cause: { ar: 'فازة ناقصة أو وصلة نجمة مفكوكة أو حمل مقفول', en: 'Lost phase, a loose star link, or a jammed load' } },
      { name: { ar: 'بيسخن بسرعة', en: 'Overheats quickly' }, cause: { ar: 'زيادة حمل، جهد غير متماثل، عزل ضعيف، أو تشغيل متكرر', en: 'Overload, unbalanced supply, weak insulation, or too many starts' } },
      { name: { ar: 'صوت واهتزاز', en: 'Noise and vibration' }, cause: { ar: 'رولمان بلي أو عدم اتزان أو ربط مرتخي', en: 'Bearings, imbalance, or loose mounting' } },
      { name: { ar: 'بيفصل الأرضي', en: 'Trips earth fault' }, cause: { ar: 'انهيار عزل بسبب رطوبة أو حرارة', en: 'Insulation breakdown from moisture or heat' } }
    ],
    tests: [
      { do: { ar: 'افصل كابلات الموتور وقِس أوم بين U1-V1 ثم V1-W1 ثم W1-U1', en: 'Disconnect the motor cables and measure U1-V1, V1-W1, W1-U1' }, expect: { ar: 'الثلاثة متساويين داخل 5%. فرق كبير = ملف ضعيف أو محروق', en: 'All three equal within 5%. A big difference means a weak or burnt winding' } },
      { do: { ar: 'قِس العزل بين كل طرف والأرضي بميجر 500V', en: 'Megger each terminal to earth at 500V' }, expect: { ar: 'أكبر من 1 MΩ. أقل من 0.5 MΩ = رطوبة أو عزل تالف', en: 'Above 1 MΩ. Below 0.5 MΩ means moisture or failed insulation' } },
      { do: { ar: 'قِس جهد الفازات الثلاثة على أطراف الكونتاكتور', en: 'Measure the three phase voltages at the contactor terminals' }, expect: { ar: 'متساوية داخل ±5% — عدم التماثل بيسخن الموتور', en: 'Equal within ±5% — unbalance heats the motor' } },
      { do: { ar: 'قِس تيار الفازات تحت الحمل', en: 'Measure the phase currents under load' }, expect: { ar: 'متساوية داخل ±10% وأقل من تيار اللوحة', en: 'Within ±10% and below the nameplate current' } }
    ],
    sim: 'motor'
  },
  {
    id: 'vfd',
    code: 'VFD',
    group: 'motion',
    symbol: 'vfd',
    name: { ar: 'الدرايف / الإنفرتر', en: 'VFD / Drive' },
    tag: { ar: 'تحكم في سرعة وعزم الموتور', en: 'Speed and torque control for the motor' },
    role: {
      ar: 'بيحوّل 3 فاز ثابت (50Hz) لتردد وجهد متغيرين، فبيتحكم في سرعة وعزم الموتور مع فرملة. في الرافعات بيدي سرعات رفع ناعمة ومنع اهتزاز الحمل، وبيرجع طاقة الفرملة إما في مقاومة أو للشبكة.',
      en: 'Converts a fixed 3-phase 50Hz supply into variable voltage and frequency, controlling motor speed and torque with braking. On cranes it gives smooth hoist steps and load holding, and dumps braking energy either in a resistor or back to the supply.'
    },
    work: {
      ar: 'الموديلات الشائعة على الرافعات: SINAMICS G120/S120 و SIMOVERT MASTERDRIVES (سيمنز). أرقام البارامترات تحت لنظام G120 — في MASTERDRIVES الأسماء مختلفة. الخرج عمره ما يتقطع تحت الحمل، والعزل بالمیجر بعد فصل كابلات الموتور فقط.',
      en: 'Common crane drives are SINAMICS G120/S120 and SIMOVERT MASTERDRIVES (Siemens). The parameter numbers below are for the G120; MASTERDRIVES names differ. Never break the output under load, and only megger with the motor cables disconnected from the drive.'
    },
    terminals: [
      { pin: 'L1 · L2 · L3', ar: 'دخل القوى 3 فاز + PE', en: 'Three-phase supply in, plus PE' },
      { pin: 'U · V · W', ar: 'خرج الموتور — ممنوع فصلهم تحت الحمل', en: 'Motor output — never disconnect under load' },
      { pin: 'DCP / DCN (+ / −)', ar: 'باص DC — للـ braking unit أو الشوكة', en: 'DC bus — for a braking unit or choke' },
      { pin: 'R1 / R2 (B+ / B−)', ar: 'مقاومة الفرملة', en: 'Braking resistor' },
      { pin: 'DI0 … DI5', ar: 'مداخل رقمية 24V (أوامر التشغيل والسرعة)', en: '24V digital inputs (run and speed commands)' },
      { pin: 'AI0 / AI1', ar: 'مدخل أنالوج 0–10V أو 4–20mA (مرجع السرعة)', en: 'Analogue input 0–10V or 4–20mA (speed reference)' },
      { pin: '24V / 0V', ar: 'تغذية مساعدة لدوائر التحكم', en: 'Auxiliary supply for the control terminals' },
      { pin: 'DO / Relay', ar: 'خرج إشارة جاهز/عطل للـ PLC', en: 'Ready/fault output to the PLC' }
    ],
    ratings: [
      { label: { ar: 'جهد الدخل', en: 'Input voltage' }, value: '380–480V ±10%', note: { ar: '50/60Hz', en: '50/60Hz' } },
      { label: { ar: 'الحمل الزائد', en: 'Overload' }, value: '150% لمدة 60 ثانية', note: { ar: 'الرفع غالبًا Heavy Duty 150%/60s', en: 'Hoist duty is usually heavy duty 150%/60s' } },
      { label: { ar: 'مدى الخرج', en: 'Output range' }, value: '0 – 300Hz', note: { ar: 'الونش عادة 0–50/100Hz', en: 'Cranes usually 0–50/100Hz' } },
      { label: { ar: 'جهد باص DC', en: 'DC bus voltage' }, value: '≈ 1.35 × جهد الدخل', note: { ar: 'حوالي 540V على 400V', en: 'About 540V on a 400V supply' } },
      { label: { ar: 'طرق التحكم', en: 'Control modes' }, value: 'V/f · SLVC · VC', note: { ar: 'VC مع إنكودر للرفع', en: 'Encoder vector control for hoist' } }
    ],
    params: [
      { name: 'p0304', label: { ar: 'جهد الموتور', en: 'Motor voltage' }, typical: '400V', note: { ar: 'من لوحة الموتور', en: 'From the motor nameplate' } },
      { name: 'p0305', label: { ar: 'تيار الموتور', en: 'Motor current' }, typical: 'من اللوحة', note: { ar: 'أهم بارامتر — عليه الحماية', en: 'The most important one — protection depends on it' } },
      { name: 'p0307', label: { ar: 'قدرة الموتور', en: 'Motor power' }, typical: 'kW', note: { ar: '', en: '' } },
      { name: 'p0310 / p0311', label: { ar: 'التردد والسرعة', en: 'Frequency & speed' }, typical: '50Hz · 1450 rpm', note: { ar: 'من اللوحة', en: 'From the plate' } },
      { name: 'p0640', label: { ar: 'حد الحمل الزائد', en: 'Overload factor' }, typical: '150%', note: { ar: 'الرفع 150–200%', en: 'Hoist 150–200%' } },
      { name: 'p1080 / p1082', label: { ar: 'أدنى وأقصى سرعة', en: 'Min / max speed' }, typical: '0 / 50Hz', note: { ar: 'حدود السرعة المسموحة', en: 'The allowed speed band' } },
      { name: 'p1120 / p1121', label: { ar: 'زمن التسريع والتباطؤ', en: 'Ramp up / ramp down' }, typical: '1–5 ثوان', note: { ar: 'تباطؤ قصير = Overvoltage', en: 'Short decel causes overvoltage' } }
    ],
    faults: [
      { name: { ar: 'F0001 — تيار زائد', en: 'F0001 — overcurrent' }, cause: { ar: 'قصر في الموتور أو الكابل، زمن تسريع قصير، بيانات موتور غلط', en: 'Short in the motor or cable, ramp too short, wrong motor data' } },
      { name: { ar: 'F0002 — جهد عالي', en: 'F0002 — overvoltage' }, cause: { ar: 'تباطؤ سريع والحمل بيدفع، مقاومة فرملة مفتوحة أو مش موصولة', en: 'Fast decel with an overhauling load, open or disconnected braking resistor' } },
      { name: { ar: 'F0003 — جهد منخفض', en: 'F0003 — undervoltage' }, cause: { ar: 'هبوط تغذية أو فازة ناقصة على الدخل', en: 'Supply dip or a missing input phase' } },
      { name: { ar: 'F0011 — حرارة الموتور', en: 'F0011 — motor overtemperature' }, cause: { ar: 'حمل زائد مستمر أو تهوية ضعيفة أو ضبط I²t', en: 'Sustained overload, poor cooling, or the I²t model set wrong' } },
      { name: { ar: 'F0070 — انقطاع الاتصال', en: 'F0070 — telegram timeout' }, cause: { ar: 'انقطاع PROFIBUS/PROFINET بين الـ PLC والدرايف', en: 'PROFIBUS/PROFINET link lost between PLC and drive' } }
    ],
    tests: [
      { do: { ar: 'قِس جهد باص DC بين DCP و DCN (بعد فصل التغذية والانتظار 5 دقائق)', en: 'Measure DC bus across DCP–DCN (isolate and wait 5 minutes first)' }, expect: { ar: 'أقل من 25V قبل اللمس. أثناء التشغيل ≈ 540V على دخل 400V', en: 'Below 25V before touching. While running about 540V on a 400V supply' } },
      { do: { ar: 'قِس جهد الخرج U-V و V-W و W-U على تردد منخفض بحمل خفيف', en: 'Measure output U-V, V-W, W-U at low frequency and light load' }, expect: { ar: 'الثلاثة متساويين. فرق كبير = مشكلة في الموتور أو الكابل', en: 'All three equal. A big difference points to the motor or cable' } },
      { do: { ar: 'افصل كابلات الموتور من الدرايف وقِس عزل الموتور', en: 'Disconnect the motor cables from the drive, then megger the motor' }, expect: { ar: 'أكبر من 1 MΩ. ممنوع الميجر والكابل موصول بالدرايف', en: 'Above 1 MΩ. Never megger with the cable on the drive' } },
      { do: { ar: 'قِس مقاومة الفرملة (بعد فصلها)', en: 'Measure the braking resistor, disconnected' }, expect: { ar: 'عشرات الأوم حسب القدرة — قيمة اللوحة، و∞ تعني مفتوحة', en: 'Tens of ohms by rating — the plate value; open circuit reads ∞' } },
      { do: { ar: 'راجع r0026 (جهد الباص) و r0027 (تيار الخرج) في الدرايف', en: 'Read r0026 (DC bus) and r0027 (output current) on the drive' }, expect: { ar: 'الباص ثابت والتيار أقل من المقنن في الحمل العادي', en: 'Stable bus, current below rated at normal load' } }
    ],
    sim: 'vfd'
  },
  {
    id: 'encoder',
    code: 'ENC',
    group: 'motion',
    symbol: 'encoder',
    name: { ar: 'الإنكودر', en: 'Encoder' },
    tag: { ar: 'قياس السرعة والموقع', en: 'Speed and position feedback' },
    role: {
      ar: 'بيحوّل دوران العمود لنبضات (Incremental) أو كود (Absolute). الدرايف بيستخدمه للتحكم في سرعة الرفع وموقع العربة، والـ PLC بيستخدمه في العد والحدود.',
      en: 'Turns shaft rotation into pulses (incremental) or a code (absolute). The drive uses it for hoist speed and trolley position; the PLC uses it for counting and limits.'
    },
    work: {
      ar: 'أعطال الإنكودر على الونش بتبان كسرعة بتتنطط أو عربة بتقف في مكان غلط. الكبلينج المرتخي والتشويش من كابلات الدرايف هما السبب الغالب قبل الإنكودر نفسه.',
      en: 'Encoder faults on a crane show as a jumping speed or a trolley stopping in the wrong place. A slipping coupling and interference from drive cables are more common than a failed encoder.'
    },
    terminals: [
      { pin: '+V / 0V', ar: 'تغذية الإنكودر (5V أو 10–30V حسب النوع)', en: 'Encoder supply (5V or 10–30V depending on type)' },
      { pin: 'A · /A', ar: 'القناة A وإشارتها المعكوسة', en: 'Channel A and its inverted signal' },
      { pin: 'B · /B', ar: 'القناة B — إزاحتها 90° عن A بتحدد الاتجاه', en: 'Channel B — 90° from A, which gives direction' },
      { pin: 'Z · /Z', ar: 'نبضة الصفر — مرجع لكل لفة', en: 'Zero pulse — one reference per revolution' },
      { pin: 'Shield', ar: 'شيلد الكابل — يتوصل من جهة الدرايف فقط', en: 'Cable shield — bonded at the drive end only' }
    ],
    ratings: [
      { label: { ar: 'عدد النبضات', en: 'Pulses per rev' }, value: '1024 · 2048 · 4096 PPR', note: { ar: 'الشائع في الرفع 1024–2048', en: '1024–2048 is common on hoist' } },
      { label: { ar: 'نوع الخرج', en: 'Output type' }, value: 'TTL 5V · HTL 24V', note: { ar: 'لازم يطابق مدخل الدرايف', en: 'Must match the drive input' } },
      { label: { ar: 'الحماية', en: 'Protection' }, value: 'IP65 / IP67', note: { ar: 'حسب مكان التركيب', en: 'Depends on where it is mounted' } },
      { label: { ar: 'أقصى تردد', en: 'Max frequency' }, value: '100 – 300 kHz', note: { ar: 'حسب الموديل', en: 'Model dependent' } }
    ],
    params: [
      { name: 'PPR', label: { ar: 'النبضات لكل لفة', en: 'Pulses per revolution' }, typical: '1024', note: { ar: 'غلطها بيخلي السرعة المعروضة غلط', en: 'Wrong value makes the displayed speed wrong' } },
      { name: 'mm/pulse', label: { ar: 'المسافة لكل نبضة', en: 'Distance per pulse' }, typical: '(π × D) ÷ (PPR × نسبة الجير)', note: { ar: 'قطر العجلة بالسنتيمتر', en: 'Wheel diameter in mm' } },
      { name: 'Invert', label: { ar: 'عكس الاتجاه', en: 'Direction invert' }, typical: 'حسب الميكانيكا', note: { ar: 'أسهل من تبديل الأسلاك', en: 'Easier than swapping wires' } }
    ],
    faults: [
      { name: { ar: 'الدرايف مش شايف سرعة', en: 'Drive sees no speed' }, cause: { ar: 'تغذية الإنكودر أو كابل مقطوع أو نوع الخرج غلط', en: 'Encoder supply, a broken cable, or the wrong output type' } },
      { name: { ar: 'سرعة بتتنطط', en: 'Speed jumps' }, cause: { ar: 'كبلينج مرتخي أو تشويش أو شيلد مش متوصل', en: 'Slipping coupling, interference, or an unbonded shield' } },
      { name: { ar: 'موقع بيزحف', en: 'Position drifts' }, cause: { ar: 'فقد نبضات أو نسبة نقل غلط أو انزلاق العجلة', en: 'Lost pulses, wrong ratio, or a slipping wheel' } },
      { name: { ar: 'اتجاه معكوس', en: 'Direction reversed' }, cause: { ar: 'A و B متبدلين', en: 'A and B swapped' } }
    ],
    tests: [
      { do: { ar: 'قِس التغذية على طرفي +V و 0V', en: 'Measure the supply across +V and 0V' }, expect: { ar: '5V أو 24V حسب النوع ±5%', en: '5V or 24V depending on type, ±5%' } },
      { do: { ar: 'شوف A و B بالأوسيلوسكوب وأنت بتلف العمود باليد', en: 'Watch A and B on a scope while turning the shaft by hand' }, expect: { ar: 'مربع نظيف، تردد بيزيد مع السرعة، وإزاحة 90° بين A و B', en: 'Clean square waves, frequency rising with speed, 90° between A and B' } },
      { do: { ar: 'قِس استمرارية الكابل وافحص الشيلد', en: 'Check cable continuity and the shield' }, expect: { ar: 'كل طرف سليم، والشيلد مش متلامس مع الإشارات', en: 'Every core continuous, and the shield not touching the signal cores' } },
      { do: { ar: 'افحص كبلينج العمود', en: 'Inspect the shaft coupling' }, expect: { ar: 'مربوط ومش بيلف على الفاضي مع العمود', en: 'Tight, and not slipping on the shaft' } }
    ]
  }
];
