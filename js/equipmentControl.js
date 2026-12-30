/**
 * Equipment library — switching & control gear.
 * Every value that depends on a model says so and gives the typical range instead.
 */

export const CONTROL_EQUIPMENT = [
  {
    id: 'contactor',
    code: 'KM',
    group: 'control',
    symbol: 'contactor',
    name: { ar: 'الكونتاكتور', en: 'Contactor' },
    tag: { ar: 'مفتاح قدرة كهرومغناطيسي', en: 'Electromagnetic power switch' },
    role: {
      ar: 'إشارة تحكم صغيرة على الملف (A1/A2) تجذب القلب فتُغلق ثلاث نقاط قوى للموتور. في الونش بيفصل ويوصل الرفع والحركة، وفي ستار-دلتا بيدخل الكونتاكتور الرئيسي ونجمي ومثلثي.',
      en: 'A small control signal on the coil (A1/A2) pulls the armature in and closes three power poles for the motor. On a crane it switches hoist and travel, and in star-delta it is the main, star and delta contactor.'
    },
    work: {
      ar: 'لو الكونتاكتور بيسخن في الرفع، الشغل الثقيل بيظهر في نقاط القوى الأول. أي كونتاكتور اتجاه لازم يكون معاه إنترلك ميكانيكي وكهربي ضد عكس الاتجاه.',
      en: 'If a contactor runs hot on hoist duty, heavy cycles show up on the power contacts first. Every direction contactor needs a mechanical and an electrical interlock against the opposite direction.'
    },
    terminals: [
      { pin: 'A1 / A2', ar: 'ملف التشغيل — من محول التحكم (220V AC غالبًا) أو 24V DC', en: 'Coil — fed from the control transformer (usually 220V AC) or 24V DC' },
      { pin: 'L1 L2 L3', ar: 'دخل القوى من القاطع أو الباص', en: 'Power in from the breaker or busbar' },
      { pin: 'T1 T2 T3', ar: 'خرج القوى للموتور أو للأوفرلود', en: 'Power out to the motor or the overload' },
      { pin: '13 / 14', ar: 'نقطة مساعدة مفتوحة (Self-hold أو إشارة للـ PLC)', en: 'Auxiliary NO (self-hold, or a signal to the PLC)' },
      { pin: '21 / 22', ar: 'نقطة مساعدة مغلقة (إنترلك ضد الاتجاه العكسي)', en: 'Auxiliary NC (interlock against the opposite direction)' },
      { pin: '31 / 32 · 43 / 44', ar: 'نقاط مساعدة إضافية NC / NO حسب الموديل', en: 'Extra NC / NO auxiliaries, model dependent' }
    ],
    ratings: [
      { label: { ar: 'جهد الملف', en: 'Coil voltage' }, value: '24V DC · 110V AC · 220V AC', note: { ar: 'لازم يطابق دائرة التحكم بالظبط', en: 'Must match the control circuit exactly' } },
      { label: { ar: 'التيار المقنن AC-3', en: 'Rated current AC-3' }, value: '9A – 95A وأعلى', note: { ar: 'يُختار أكبر من تيار الموتور الكامل FLA', en: 'Pick one above the motor full-load current' } },
      { label: { ar: 'التيار AC-1', en: 'AC-1 current' }, value: 'حوالي 1.4 × قيمة AC-3', note: { ar: 'للأحمال المقاومة فقط', en: 'Resistive loads only' } },
      { label: { ar: 'جهد العزل Ui', en: 'Insulation voltage Ui' }, value: '690V', note: { ar: 'حسب العائلة', en: 'Series dependent' } },
      { label: { ar: 'العمر', en: 'Life' }, value: '~10 مليون عملية ميكانيكية · ~1 مليون كهربية على AC-3', note: { ar: 'التشغيل المتكرر بيقصّر العمر', en: 'Frequent switching shortens it' } },
      { label: { ar: 'المعيار', en: 'Standard' }, value: 'IEC 60947-4-1', note: { ar: '', en: '' } }
    ],
    params: [
      { name: 'Coil', label: { ar: 'جهد الملف', en: 'Coil voltage' }, typical: '220V AC', note: { ar: 'لو جهد التحكم واقع 15% الكونتاكتور بيطن', en: 'Below about 85% of rated coil voltage the contactor chatters' } },
      { name: 'Interlock', label: { ar: 'الإنترلك', en: 'Interlock' }, typical: 'ميكانيكي + 21/22', note: { ar: 'الاتجاهان عمرهم ما يسحبوا مع بعض', en: 'Both directions must never pull in together' } },
      { name: 'Safety', label: { ar: 'دور الأمان', en: 'Safety role' }, typical: '—', note: { ar: 'الكونتاكتور العادي مش بديل عن كونتاكتور أمان أو ريلاي أمان', en: 'An ordinary contactor is not a substitute for a safety contactor or safety relay' } }
    ],
    faults: [
      { name: { ar: 'بيطن ومش بيثبت', en: 'Chatters and will not hold' }, cause: { ar: 'جهد ملف منخفض أو فازة تحكم ناقصة أو طرف مرتخي', en: 'Low coil voltage, a missing control phase, or a loose terminal' } },
      { name: { ar: 'مش بيسحب خالص', en: 'Does not pull in at all' }, cause: { ar: 'ملف مفتوح أو دائرة تحكم مقطوعة (أوفرلود فاصل، إيقاف طوارئ)', en: 'Open coil, or an open control circuit (overload tripped, E-stop)' } },
      { name: { ar: 'بيلحم ومش بيفصل', en: 'Welds and will not open' }, cause: { ar: 'قصر أو تيار بدء عالي أو نقاط مستهلكة — خطر مباشر على الموتور', en: 'Short circuit, high inrush, or worn contacts — a direct danger to the motor' } },
      { name: { ar: 'بيسخن والنقاط بتسمر', en: 'Runs hot, contacts discolour' }, cause: { ar: 'نقاط مستهلكة أو ربط أطراف مرتخي أو كونتاكتور أصغر من الحمل', en: 'Worn contacts, loose terminations, or a contactor undersized for the load' } }
    ],
    tests: [
      { do: { ar: 'افصل التغذية وقِس أوم بين A1 و A2', en: 'Isolate the supply and measure ohms across A1–A2' }, expect: { ar: 'ملف سليم = عشرات إلى مئات الأوم (حسب الحجم). مفتوح = الملف تالف. صفر تقريبًا = ملف مقصوص', en: 'Good coil reads tens to hundreds of ohms (size dependent). Open = failed coil. Near zero = shorted coil' } },
      { do: { ar: 'قِس الجهد على A1/A2 أثناء محاولة التشغيل', en: 'Measure the voltage on A1/A2 while the start command is held' }, expect: { ar: 'يساوي جهد التحكم ±10%. أقل من 85% = سبب الطنين', en: 'Equal to control voltage ±10%. Below 85% explains chattering' } },
      { do: { ar: 'قِس استمرارية 13/14 و 21/22 في الراحة وبعد الضغط على القلب يدويًا', en: 'Check continuity of 13/14 and 21/22 at rest and with the armature pressed in by hand' }, expect: { ar: '13/14 مفتوحة في الراحة ومقفولة عند السحب، و21/22 بالعكس', en: '13/14 open at rest and closed when pulled in; 21/22 the opposite' } },
      { do: { ar: 'افصل الحمل وقِس أوم بين L1-T1 ثم L2-T2 و L3-T3', en: 'Disconnect the load and measure L1-T1, L2-T2, L3-T3' }, expect: { ar: '∞ في الراحة، وقريب من صفر عند ضغط القلب', en: 'Open at rest, near zero with the armature pressed in' } },
      { do: { ar: 'شغّل الحمل وقِس تيار الفازات الثلاثة', en: 'Run the load and measure the three phase currents' }, expect: { ar: 'تماثل داخل ±10% ويساوي تيار اللوحة', en: 'Balanced within ±10% and equal to the nameplate current' } }
    ],
    sim: 'km_coil'
  },
  {
    id: 'overload',
    code: 'OL',
    group: 'control',
    symbol: 'overload',
    name: { ar: 'الأوفرلود الحراري', en: 'Thermal overload relay' },
    tag: { ar: 'حماية الموتور من الزيادة والسقوط', en: 'Motor protection against overload and phase loss' },
    role: {
      ar: 'شرائح ثنائية المعدن بتسخن بتيار الموتور، وعند الزيادة بتفتح النقطة 95/96 فتفصل دائرة التحكم وتوقف الكونتاكتور. بيحمي من الزيادة البسيطة المستمرة وسقوط فازة، مش من القصر.',
      en: 'Bimetallic strips heat with the motor current; on overload they open 95/96, which drops the control circuit and the contactor. It protects against sustained overload and phase loss, not against short circuits.'
    },
    work: {
      ar: 'في الونش الحركة والرفع بيشتغلوا متقطع، فالضبط على تيار اللوحة بالظبط مهم. أوفرلود مضبوط عالي بيخلي الموتور يسخن من غير ما حد يحس.',
      en: 'Crane hoist and travel run on an intermittent duty cycle, so setting it to the nameplate current matters. An overload set too high lets the motor cook silently.'
    },
    terminals: [
      { pin: '1 / 2 · 3 / 4 · 5 / 6', ar: 'مسار القوى — بيدخل من الكونتاكتور ويخرج للموتور', en: 'Power path — in from the contactor, out to the motor' },
      { pin: '95 / 96', ar: 'نقطة مغلقة بتفتح عند الفصل — بتوصل في سلسلة التحكم', en: 'NC contact that opens on trip — wired in the control chain' },
      { pin: '97 / 98', ar: 'نقطة مفتوحة بتقفل عند الفصل — للمبة أو إشارة للـ PLC', en: 'NO contact that closes on trip — lamp or PLC signal' },
      { pin: 'RESET', ar: 'زر إعادة التعيين (يدوي أو تلقائي حسب الموديل)', en: 'Reset button (manual or auto, model dependent)' },
      { pin: 'TEST', ar: 'زر اختبار بيفصل الميكانيزم من غير تيار', en: 'Test lever that trips the mechanism without current' }
    ],
    ratings: [
      { label: { ar: 'فئة الفصل', en: 'Trip class' }, value: 'Class 10 · 20 · 30', note: { ar: '10 للأحمال العادية، 20 للبدء الطويل', en: '10 for normal loads, 20 for long starts' } },
      { label: { ar: 'مدى الضبط', en: 'Setting range' }, value: '0.1A – 100A وأعلى', note: { ar: 'حسب الحجم؛ اختر مدى يغطي تيار الموتور', en: 'Size dependent; pick a range that brackets the motor current' } },
      { label: { ar: 'التعويض الحراري', en: 'Ambient compensation' }, value: '−20 … +60 °C', note: { ar: 'بدونها الضبط بيتغير مع حرارة اللوحة', en: 'Without it the setting drifts with panel temperature' } },
      { label: { ar: 'جهد العزل', en: 'Insulation voltage' }, value: '690V', note: { ar: '', en: '' } },
      { label: { ar: 'المعيار', en: 'Standard' }, value: 'IEC 60947-4-1', note: { ar: '', en: '' } }
    ],
    params: [
      { name: 'Ir', label: { ar: 'تيار الضبط', en: 'Current setting' }, typical: 'تيار اللوحة × 1.0', note: { ar: 'في ستار-دلتا يُضبط على تيار الموتور الكامل داخل الدلتا', en: 'In star-delta set it to full motor current, in the delta path' } },
      { name: 'Class', label: { ar: 'فئة الفصل', en: 'Trip class' }, typical: '10', note: { ar: 'Class 20 لو البدء طويل أو الحمل ثقيل', en: 'Class 20 for long starts or heavy loads' } },
      { name: 'Reset', label: { ar: 'إعادة التعيين', en: 'Reset mode' }, typical: 'يدوي', note: { ar: 'اليدوي يمنع إعادة التشغيل المفاجئ', en: 'Manual prevents an unexpected restart' } }
    ],
    faults: [
      { name: { ar: 'بيفصل بعد دقائق من التشغيل', en: 'Trips a few minutes into the run' }, cause: { ar: 'ضبط أقل من تيار الموتور، فازة ناقصة، حمل ميكانيكي، أو حرارة اللوحة', en: 'Setting below motor current, a lost phase, mechanical load, or panel heat' } },
      { name: { ar: 'مش بيفصل والموتور بيسخن', en: 'Never trips while the motor overheats' }, cause: { ar: 'نقاط 95/96 ملحومة أو الضبط عالي أو الأوفرلود مش على مسار التيار الصح', en: 'Welded 95/96, setting too high, or the relay is not in the current path' } },
      { name: { ar: 'بيفصل عند البدء', en: 'Trips on start' }, cause: { ar: 'Class 10 مع بدء طويل أو ضبط منخفض', en: 'Class 10 with a long start, or a low setting' } }
    ],
    tests: [
      { do: { ar: 'افصل التغذية وقِس استمرارية 95/96 و 97/98', en: 'Isolate and check continuity of 95/96 and 97/98' }, expect: { ar: '95/96 مقفولة و97/98 مفتوحة في الراحة', en: '95/96 closed and 97/98 open at rest' } },
      { do: { ar: 'اضغط زر TEST', en: 'Press the TEST lever' }, expect: { ar: '95/96 تفتح و97/98 تقفل — لو مفيش تغيير الميكانيزم تالف', en: '95/96 opens and 97/98 closes — no change means a failed mechanism' } },
      { do: { ar: 'قِس تيار الفازات الثلاثة تحت الحمل', en: 'Measure the three phase currents under load' }, expect: { ar: 'متساوية داخل ±10% وأقل من الضبط', en: 'Within ±10% of each other and below the setting' } },
      { do: { ar: 'قِس الجهد على 95/96 في دائرة التحكم أثناء التشغيل', en: 'Measure the voltage across 95/96 in the control circuit while running' }, expect: { ar: 'قريب من صفر (مقفولة). جهد كامل يعني النقطة مفتوحة', en: 'Near zero (closed). Full voltage means the contact is open' } }
    ],
    sim: 'ol_contact'
  },
  {
    id: 'pushbutton',
    code: 'SB',
    group: 'control',
    symbol: 'pushbutton',
    name: { ar: 'البوش بوتون والمفاتيح', en: 'Push buttons & switches' },
    tag: { ar: 'أوامر التشغيل والإيقاف والطوارئ', en: 'Start, stop and emergency commands' },
    role: {
      ar: 'زر البدء بيقفل لحظيًا (NO)، وزر الإيقاف بيفتح (NC) عشان أي سلك مقطوع يوقف الماكينة بدل ما يشغلها غلط. زر الطوارئ لازم يكون NC مع قفل ميكانيكي.',
      en: 'The start button closes momentarily (NO); the stop button opens (NC) so a broken wire stops the machine instead of starting it. An emergency stop must be NC with a latching mechanism.'
    },
    work: {
      ar: 'أزرار الونش بتتعرض لرطوبة واهتزاز، فأكتر عطل متكرر هو تلامس داخل الزر أو سلك مقطوع عند المدخل.',
      en: 'Crane push buttons see moisture and vibration; the usual failure is a dirty contact inside the button or a broken wire at the gland.'
    },
    terminals: [
      { pin: '13 / 14', ar: 'نقطة مفتوحة NO — زر البدء', en: 'NO contact — start button' },
      { pin: '21 / 22', ar: 'نقطة مغلقة NC — زر الإيقاف والطوارئ', en: 'NC contact — stop and emergency stop' },
      { pin: 'X1 / X2', ar: 'طرفي اللمبة داخل الزر (إن وجدت)', en: 'Lamp terminals inside the button, if fitted' },
      { pin: 'PE', ar: 'أرضي القاعدة المعدنية', en: 'Earth on the metal base' }
    ],
    ratings: [
      { label: { ar: 'التيار', en: 'Current' }, value: '10A / 400V AC-15', note: { ar: 'أحمال تحكم فقط', en: 'Control loads only' } },
      { label: { ar: 'المقاس', en: 'Mounting' }, value: '22 mm', note: { ar: 'الشائع في اللوحات', en: 'The common panel size' } },
      { label: { ar: 'الحماية', en: 'Protection' }, value: 'IP65', note: { ar: 'من الوش', en: 'From the front' } },
      { label: { ar: 'العمر الميكانيكي', en: 'Mechanical life' }, value: '~1 مليون ضغطة', note: { ar: 'أقل بكتير للأزرار المستخدمة كل يوم', en: 'Far less for buttons used every day' } }
    ],
    params: [
      { name: 'NO/NC', label: { ar: 'نوع التلامس', en: 'Contact type' }, typical: 'NO للبدء · NC للإيقاف', note: { ar: 'الإيقاف دائمًا NC (Fail-safe)', en: 'Stop is always NC (fail-safe)' } },
      { name: 'E-Stop', label: { ar: 'الطوارئ', en: 'Emergency stop' }, typical: 'NC + قفل', note: { ar: 'لازم يفتح فعليًا ويثبت مفتوح لحد إعادة التعيين', en: 'Must actually open and stay open until reset' } }
    ],
    faults: [
      { name: { ar: 'الزر مش بيستجيب', en: 'Button does nothing' }, cause: { ar: 'تلامس متسخ أو سلك مفصول عند الطرف', en: 'Dirty contact or a wire off the terminal' } },
      { name: { ar: 'الماكينة مش بتقف', en: 'Machine will not stop' }, cause: { ar: 'نقطة NC ملحومة أو الزر مربوط على NO بالغلط', en: 'Welded NC contact, or the button wired NO by mistake' } },
      { name: { ar: 'بيفصل لوحده', en: 'Stops by itself' }, cause: { ar: 'اهتزاز بيفتح نقطة NC أو طرف مرتخي', en: 'Vibration opening the NC contact, or a loose terminal' } }
    ],
    tests: [
      { do: { ar: 'قِس استمرارية 13/14 قبل وبعد الضغط', en: 'Check continuity of 13/14 before and while pressing' }, expect: { ar: '∞ قبل، وصفر عند الضغط', en: 'Open before, near zero while pressed' } },
      { do: { ar: 'قِس استمرارية 21/22 قبل وبعد الضغط', en: 'Check continuity of 21/22 before and while pressing' }, expect: { ar: 'صفر قبل، و∞ عند الضغط', en: 'Near zero before, open while pressed' } },
      { do: { ar: 'قِس الجهد على طرفي النقطة وأنت بتضغط', en: 'Measure the voltage across the contact while operating it' }, expect: { ar: 'بيتغير من جهد التحكم إلى صفر (أو العكس)', en: 'Switches between control voltage and zero' } }
    ],
    sim: 'pb_start'
  },
  {
    id: 'relay',
    code: 'KA',
    group: 'control',
    symbol: 'relay',
    name: { ar: 'الريلاي المساعد', en: 'Control relay' },
    tag: { ar: 'عزل وتكبير إشارات التحكم', en: 'Isolating and multiplying control signals' },
    role: {
      ar: 'ملف صغير بنقاط متعددة، بيستخدم لعزل إشارة الـ PLC عن دوائر 220V، أو لتكرار إشارة واحدة على أكتر من مسار (لمبات، إنترلك، إشارة للكابينة).',
      en: 'A small coil with several contacts. It isolates a PLC output from 220V circuits, or repeats one signal onto several paths (lamps, interlocks, a signal back to the cabin).'
    },
    work: {
      ar: 'ريلاي 24V DC مع دايود عكسي على الملف، وترتيب أطراف السوكت هو أكتر حاجة بتتلخبط عند التبديل السريع.',
      en: 'A 24V DC relay with a flyback diode on the coil; the socket terminal numbering is what gets mixed up during a quick swap.'
    },
    terminals: [
      { pin: 'A1 / A2', ar: 'الملف (A1 موجب في DC غالبًا)', en: 'Coil (A1 is usually positive on DC)' },
      { pin: '11 · 12 · 14', ar: 'مشترك / مغلقة / مفتوحة — المجموعة الأولى', en: 'Common / NC / NO — first pole' },
      { pin: '21 · 22 · 24', ar: 'مشترك / مغلقة / مفتوحة — المجموعة الثانية', en: 'Common / NC / NO — second pole' },
      { pin: 'A2 / 14', ar: 'دايود الحماية عكس الملف في DC', en: 'Flyback diode across the coil on DC' }
    ],
    ratings: [
      { label: { ar: 'جهد الملف', en: 'Coil voltage' }, value: '24V DC · 220V AC', note: { ar: 'حسب دائرة التحكم', en: 'Matches the control circuit' } },
      { label: { ar: 'تيار التلامس', en: 'Contact current' }, value: '5A – 10A', note: { ar: 'مش للقوى', en: 'Not for power circuits' } },
      { label: { ar: 'العمر', en: 'Life' }, value: '~10 مليون عملية ميكانيكية', note: { ar: '', en: '' } }
    ],
    params: [
      { name: 'Diode', label: { ar: 'دايود الحماية', en: 'Flyback diode' }, typical: '1N4007 على ملف DC', note: { ar: 'من غيره بيقتل مخرج الـ PLC', en: 'Without it the PLC output dies' } },
      { name: 'Socket', label: { ar: 'ترتيب السوكت', en: 'Socket layout' }, typical: '11-12-14', note: { ar: 'اتأكد من الرقم المكتوب على السوكت مش من الشكل', en: 'Read the numbers on the socket, do not go by shape' } }
    ],
    faults: [
      { name: { ar: 'الريلاي مش بيسحب', en: 'Relay does not pull in' }, cause: { ar: 'ملف مفتوح أو دايود معكوس أو مخرج PLC تالف', en: 'Open coil, reversed diode, or a dead PLC output' } },
      { name: { ar: 'نقطة ملحومة', en: 'Welded contact' }, cause: { ar: 'حمل أعلى من تيار التلامس أو حمل حثي بدون حماية', en: 'Load above the contact rating, or an inductive load without suppression' } }
    ],
    tests: [
      { do: { ar: 'قِس أوم الملف بين A1 و A2', en: 'Measure ohms across A1–A2' }, expect: { ar: 'مئات الأوم لملف 24V DC، وعشرات لملف 220V AC (حسب الموديل)', en: 'Hundreds of ohms for a 24V DC coil, tens for a 220V AC coil (model dependent)' } },
      { do: { ar: 'قِس الجهد على الملف وقت الأمر', en: 'Measure coil voltage when the command is on' }, expect: { ar: 'يساوي جهد التحكم ±10%', en: 'Control voltage ±10%' } },
      { do: { ar: 'قِس استمرارية 11-14 و 11-12 في الحالتين', en: 'Check continuity of 11-14 and 11-12 in both states' }, expect: { ar: 'بتتبدل مع سحب الريلاي', en: 'They swap as the relay pulls in' } }
    ]
  },
  {
    id: 'timer',
    code: 'KT',
    group: 'control',
    symbol: 'timer',
    name: { ar: 'التايمر الزمني', en: 'Timer relay' },
    tag: { ar: 'تأخير زمني في دوائر التحكم', en: 'Time delay in control circuits' },
    role: {
      ar: 'بيأخر إشارة بمدة مضبوطة: انتقال ستار-دلتا، تأخير تشغيل مروحة، تأخير فرامل، أو زمن إنذار. النوع الغالب On-Delay (يعد بعد وصول الإشارة).',
      en: 'Delays a signal by a set time: star-delta changeover, fan run-on, brake release, or an alarm delay. The common type is on-delay (times after the signal arrives).'
    },
    work: {
      ar: 'زمن الانتقال في ستار-دلتا على الونش عادة 3–8 ثوان (الشائع 5) — قصير أوي بيخلي تيار الدلتا عالي، وطويل أوي بيسخن الموتور على النجمي.',
      en: 'Star-delta transition on crane drives is usually 3–8 s (5 s is common). Too short and the delta current spikes; too long and the motor heats up in star.'
    },
    terminals: [
      { pin: 'A1 / A2', ar: 'تغذية التايمر', en: 'Timer supply' },
      { pin: '15 · 16 · 18', ar: 'مشترك / مغلقة / مفتوحة — متأخرة', en: 'Common / NC / NO — delayed' },
      { pin: '25 · 26 · 28', ar: 'مجموعة تانية متأخرة (حسب الموديل)', en: 'Second delayed pole (model dependent)' }
    ],
    ratings: [
      { label: { ar: 'المدى الزمني', en: 'Time range' }, value: '0.1 ثانية – 100 ساعة', note: { ar: 'بمضاعف على الوجه', en: 'Set by a multiplier on the dial' } },
      { label: { ar: 'التغذية', en: 'Supply' }, value: '24V DC · 220V AC', note: { ar: '', en: '' } },
      { label: { ar: 'تيار التلامس', en: 'Contact rating' }, value: '5A', note: { ar: '', en: '' } }
    ],
    params: [
      { name: 'T', label: { ar: 'زمن الانتقال', en: 'Transition time' }, typical: '3–8 ثوان (5 شائع)', note: { ar: 'اضبطه على حسب الموتور والحمل', en: 'Set it to the motor and load' } },
      { name: 'Mode', label: { ar: 'نوع التأخير', en: 'Delay mode' }, typical: 'On-delay', note: { ar: 'اتأكد من الرسم على الوجه', en: 'Read the diagram on the front' } }
    ],
    faults: [
      { name: { ar: 'مش بيعد', en: 'Does not time' }, cause: { ar: 'تغذية ناقصة أو المدى على وضع غلط', en: 'Missing supply, or the range switch in the wrong position' } },
      { name: { ar: 'بيعد ومش بينقل', en: 'Times out but nothing changes' }, cause: { ar: 'نقطة 15/18 تالفة أو كونتاكتور الدلتا مش بيسحب', en: 'Failed 15/18 contact, or the delta contactor does not pull in' } },
      { name: { ar: 'التوقيت غير ثابت', en: 'Timing drifts' }, cause: { ar: 'تغذية غير مستقرة أو تايمر إلكتروني تالف', en: 'Unstable supply or a failing electronic timer' } }
    ],
    tests: [
      { do: { ar: 'قِس الجهد على A1/A2', en: 'Measure the voltage on A1/A2' }, expect: { ar: 'جهد التحكم كامل', en: 'Full control voltage' } },
      { do: { ar: 'قِس استمرارية 15/18 قبل الزمن وبعده', en: 'Check continuity of 15/18 before and after the delay' }, expect: { ar: 'مفتوحة قبل، ومقفولة بعد الزمن المضبوط', en: 'Open before, closed after the set time' } },
      { do: { ar: 'قِس الزمن الفعلي بساعة', en: 'Time it with a stopwatch' }, expect: { ar: 'مطابق للضبط ±10%', en: 'Within ±10% of the setting' } }
    ],
    sim: 'timer_coil'
  }
];
