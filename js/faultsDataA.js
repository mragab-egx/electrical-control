/**
 * Fault library — part A: switching, protection, motors.
 * Every fault is a named, real field fault with a diagnosis path, not a random draw.
 */

export const FAULTS_A = [
  {
    id: 'ct-chatter',
    equipment: 'contactor',
    name: { ar: 'الكونتاكتور يطن ولا يثبت', en: 'Contactor chatters and will not hold' },
    symptom: {
      ar: 'صوت طنين سريع من الكونتاكتور، النقاط بتفتح وتقفل بسرعة، والموتور بيدب أو مش بيدور. ساعات بيسخن الملف وبيحرق.',
      en: 'Fast buzzing from the contactor, contacts opening and closing rapidly, the motor stutters or will not run. The coil can overheat and burn.'
    },
    safety: {
      ar: 'متلمسش أطراف القوى. القياس على دائرة التحكم فقط، والملف بيسخن بسرعة.',
      en: 'Do not touch the power terminals. Measure on the control circuit only; the coil heats up fast.'
    },
    causes: [
      { ar: 'جهد ملف أقل من 85% (هبوط في محول التحكم)', en: 'Coil voltage below 85% (control transformer sagging)' },
      { ar: 'طرف مرتخي في دائرة الملف (A1 أو A2)', en: 'Loose terminal in the coil circuit (A1 or A2)' },
      { ar: 'نقطة NC في سلسلة التحكم بتفتح وتقفل (زر إيقاف أو إنترلك)', en: 'An NC contact in the control chain opening and closing (stop button or interlock)' },
      { ar: 'ملف بجهد غلط (24V على 220V أو العكس)', en: 'Wrong coil voltage (24V coil on 220V, or the reverse)' },
      { ar: 'كونتاكتور بنقاط مساعدة متسخة' , en: 'Dirty auxiliary contacts' }
    ],
    steps: [
      { do: { ar: 'قِس الجهد على A1/A2 وقت الأمر', en: 'Measure the voltage on A1/A2 while the command is held' }, expect: { ar: 'ثابت ويساوي جهد التحكم ±10%. لو بينزل ويرتفع = مشكلة في الدائرة مش في الكونتاكتور', en: 'Steady at control voltage ±10%. If it dips and recovers, the fault is in the circuit, not the contactor' } },
      { do: { ar: 'قِس الجهد على كل نقطة NC في سلسلة التحكم بالترتيب', en: 'Measure across each NC contact in the control chain in order' }, expect: { ar: 'صفر على النقاط المغلقة. جهد كامل على نقطة = النقطة مفتوحة أو طرف مرتخي', en: 'Zero across closed contacts. Full voltage across one means that contact is open or a terminal is loose' } },
      { do: { ar: 'قِس أوم الملف بعد الفصل', en: 'Measure coil resistance with the supply off' }, expect: { ar: 'ثابت. لو بيسخن بعد دقيقة تشغيل والجهد سليم = الملف على وشك يحرق', en: 'Steady. If it heats within a minute at correct voltage, the coil is failing' } },
      { do: { ar: 'راجع جهد محول التحكم وتحميله', en: 'Check the control transformer voltage and its load' }, expect: { ar: '220V ±10% عند أقصى حمل تحكم', en: '220V ±10% at maximum control load' } }
    ],
    fix: {
      ar: 'اربط الأطراف، استبدل النقطة أو الزر التالف، أو غيّر الملف/الكونتاكتور لو الجهد سليم والملف بيسخن.',
      en: 'Tighten terminals, replace the faulty contact or button, or change the coil/contactor if voltage is correct and the coil still heats.'
    },
    prevention: {
      ar: 'افحص ربط أطراف التحكم كل صيانة، وقِس جهد محول التحكم تحت الحمل.',
      en: 'Check control terminations each service and measure the control transformer under load.'
    }
  },
  {
    id: 'ct-welded',
    equipment: 'contactor',
    name: { ar: 'الكونتاكتور ملحوم والموتور مش بيقف', en: 'Welded contactor, motor will not stop' },
    symptom: {
      ar: 'الموتور بيفضل شغال بعد إيقاف الأمر، أو بيدور في اتجاه واحد مهما عملت. النقاط ملحومة أو القلب عالق.',
      en: 'The motor keeps running after the command is removed, or runs in one direction whatever you do. Contacts are welded or the armature is stuck.'
    },
    safety: {
      ar: 'خطورة عالية: القطع من القاطع الرئيسي فقط، ومتفتحش اللوحة والموتور شغال. متضغطش على القلب بإيدك.',
      en: 'High risk: isolate at the main breaker only, and do not open the panel with the motor running. Never push the armature in by hand.'
    },
    causes: [
      { ar: 'قصر أو تيار بدء عالي لحم النقاط', en: 'A short or high inrush welded the contacts' },
      { ar: 'نقاط مستهلكة ومركبة على حمل أكبر من تصنيفها', en: 'Worn contacts on a load above their rating' },
      { ar: 'تشغيل وإيقاف متكرر بسرعة', en: 'Very frequent switching' },
      { ar: 'قلب أو ميكانيزم عالق (شوائب أو صدأ)', en: 'Stuck armature or mechanism (dirt or rust)' }
    ],
    steps: [
      { do: { ar: 'افصل القاطع الرئيسي وقفل عليه، وقِس أوم بين L1-T1 و L2-T2 و L3-T3', en: 'Isolate and lock the main breaker, then measure L1-T1, L2-T2, L3-T3' }, expect: { ar: '∞ في الراحة. أي قراءة قريبة من صفر = نقاط ملحومة', en: 'Open at rest. Any near-zero reading means welded contacts' } },
      { do: { ar: 'ضغط القلب يدويًا وفكّه واختبر رجوعه', en: 'Press the armature in by hand, release, and watch it return' }, expect: { ar: 'يرجع بسرعة وبصوت واضح. البطء أو العلق = ميكانيزم تالف', en: 'Returns quickly and cleanly. Slow or stuck means a failed mechanism' } },
      { do: { ar: 'افحص دائرة القوى قبل تغيير الكونتاكتور', en: 'Check the power circuit before replacing the contactor' }, expect: { ar: 'مقاومة عزل الكابل والموتور سليمة (لا قصر)', en: 'Cable and motor insulation healthy (no short)' } }
    ],
    fix: {
      ar: 'استبدل الكونتاكتور، وافحص سبب التيار العالي (قصر أو بدء متكرر) قبل التشغيل. لو الموتور شغال على فازتين لوقت طويل، افحص الملفات.',
      en: 'Replace the contactor and find the cause of the high current (short or repeated starts) before restarting. If the motor ran on two phases for long, check the windings.'
    },
    prevention: {
      ar: 'كونتاكتور بحجم مناسب للحمل، وكشف قصر قبل التشغيل، وفحص النقاط دوريًا.',
      en: 'Size the contactor to the load, clear the fault before restart, and inspect contacts on a schedule.'
    }
  },
  {
    id: 'ol-trip-minutes',
    equipment: 'overload',
    name: { ar: 'الأوفرلود يفصل بعد دقائق من التشغيل', en: 'Overload trips a few minutes into the run' },
    symptom: {
      ar: 'الماكينة بتشتغل طبيعي ثم بتفصل بعد دقائق (أو بعد وقت أطول تحت الحمل الثقيل)، وإعادة التشغيل بتنجح وبعدين تفصل تاني.',
      en: 'The machine runs normally then trips after minutes (or later under heavy load); it restarts and trips again.'
    },
    safety: {
      ar: 'الأوفرلود مش بيعزل. افصل القاطع قبل أي فحص، ومتعملش إعادة تعيين متكررة والموتور سخن.',
      en: 'An overload does not isolate. Open the breaker before any check, and do not reset repeatedly while the motor is hot.'
    },
    causes: [
      { ar: 'الضبط أقل من تيار لوحة الموتور', en: 'Setting below the motor nameplate current' },
      { ar: 'فازة ناقصة أو جهد غير متماثل', en: 'A lost phase or unbalanced voltage' },
      { ar: 'حمل ميكانيكي زائد (فرامل مش مفتوحة، رولمان، تروس)', en: 'Mechanical overload (brake not releasing, bearings, gearing)' },
      { ar: 'حرارة اللوحة عالية أو مروحة تبريد واقفة', en: 'High panel temperature or a stopped cooling fan' },
      { ar: 'أوفرلود تالف أو Class غلط لبدء طويل', en: 'Failed relay, or the wrong trip class for a long start' }
    ],
    steps: [
      { do: { ar: 'قِس تيار الفازات الثلاثة تحت الحمل واكتب الأرقام', en: 'Measure the three phase currents under load and write the numbers down' }, expect: { ar: 'متساوية داخل ±10% وأقل من الضبط. فازة أعلى بكتير = مشكلة في الموتور أو الحمل', en: 'Within ±10% and below the setting. One phase far higher points to the motor or the load' } },
      { do: { ar: 'قِس جهد الفازات الثلاثة على أطراف الدخل', en: 'Measure the three voltages at the incoming terminals' }, expect: { ar: 'متساوية داخل ±5%. فازة ناقصة = سبب مباشر للفصل', en: 'Equal within ±5%. A missing phase is a direct cause' } },
      { do: { ar: 'قارن ضبط الأوفرلود بتيار اللوحة', en: 'Compare the setting with the nameplate current' }, expect: { ar: 'الضبط = تيار اللوحة (×1.0). لو أقل، ارفعه للقيمة الصح وأعد القياس', en: 'Setting = nameplate current (×1.0). If lower, correct it and re-measure' } },
      { do: { ar: 'افحص الفرامل الميكانيكية وسهولة دوران العمود باليد (بعد الفصل)', en: 'Check the mechanical brake and turn the shaft by hand (isolated)' }, expect: { ar: 'العمود بيلف بحرية والفرامل مفتوحة كهربيًا وقت التشغيل', en: 'The shaft turns freely and the brake releases when energised' } },
      { do: { ar: 'قِس حرارة اللوحة ومسار التهوية', en: 'Check panel temperature and airflow' }, expect: { ar: 'أقل من 40°C حول الأوفرلود لو معوّض حراريًا', en: 'Below 40°C around the relay if it is temperature compensated' } }
    ],
    fix: {
      ar: 'اضبط التيار على لوحة الموتور، أصلح الفازة أو الحمل الميكانيكي، وحسّن التهوية. لو كل حاجة سليمة والتيار أقل من الضبط، استبدل الأوفرلود.',
      en: 'Set the current to the nameplate, fix the phase or mechanical load, and improve cooling. If everything checks out and current is below the setting, replace the relay.'
    },
    prevention: {
      ar: 'سجّل تيار الفازات في كل صيانة، وخلي الضبط مكتوب على اللوحة.',
      en: 'Log the phase currents at every service and write the setting on the panel.'
    }
  },
  {
    id: 'ol-no-trip',
    equipment: 'overload',
    name: { ar: 'الأوفرلود مش بيفصل والموتور بيسخن', en: 'Overload never trips while the motor overheats' },
    symptom: {
      ar: 'الموتور سخن ورِيحة عزل، والتيار أعلى من اللوحة، والأوفرلود مش بيفصل. أو بيفصل بعد ما الموتور يكون اتأذى.',
      en: 'The motor is hot with a hot insulation smell, current is above the nameplate, and the relay never trips — or trips after the motor is already damaged.'
    },
    safety: {
      ar: 'متلمسش جسم الموتور السخن. افصل القاطع وانتظر التبريد قبل أي فحص.',
      en: 'Do not touch a hot motor frame. Isolate and let it cool before any check.'
    },
    causes: [
      { ar: 'الضبط على أقصى المدى أو ملزوق', en: 'Setting at the top of the range, or jammed' },
      { ar: 'نقطة 95/96 ملحومة (مش بتفتح)', en: 'Welded 95/96 that never opens' },
      { ar: 'الأوفرلود مش على مسار تيار الموتور (مثبت غلط)', en: 'The relay is not in the motor current path (mounted wrong)' },
      { ar: 'Class أعلى من اللازم مع حمل زائد مستمر', en: 'A trip class too high for a sustained overload' }
    ],
    steps: [
      { do: { ar: 'قِس تيار الموتور وقارنه باللوحة', en: 'Measure motor current against the nameplate' }, expect: { ar: 'لو أعلى من اللوحة بـ 10% والحماية مش بتفصل = الحماية مش شغالة', en: 'If it is 10% above the plate and protection has not tripped, protection is not working' } },
      { do: { ar: 'اضغط TEST وقِس 95/96', en: 'Press TEST and measure 95/96' }, expect: { ar: 'لازم تفتح. لو ما فتحتش، الميكانيزم أو النقطة تالف', en: 'It must open. If it does not, the mechanism or contact has failed' } },
      { do: { ar: 'راجع مسار القوى: هل الأوفرلود بين الكونتاكتور والموتور؟', en: 'Trace the power path: is the relay between contactor and motor?' }, expect: { ar: 'كل تيار الموتور لازم يعدي على الأوفرلود', en: 'All motor current must pass through the relay' } },
      { do: { ar: 'راجع درجة الضبط على الوجه', en: 'Read the setting dial' }, expect: { ar: 'مطابقة لتيار اللوحة', en: 'Matches the nameplate current' } }
    ],
    fix: {
      ar: 'استبدل الأوفرلود أو صحّح تركيبه، واضبط التيار. لو الموتور اشتغل مدة طويلة بزيادة، افحص العزل والتيار بدون حمل.',
      en: 'Replace or re-mount the relay and set the current. If the motor ran overloaded for long, check insulation and no-load current.'
    },
    prevention: {
      ar: 'اختبار زر TEST كل صيانة، ومراجعة الضبط بعد أي تغيير موتور.',
      en: 'Test the relay at every service and re-check the setting after any motor change.'
    }
  },
  {
    id: 'mtr-single-phase',
    equipment: 'motor',
    name: { ar: 'الموتور يطن ومش بيدور (فازة ناقصة)', en: 'Motor hums and will not turn (lost phase)' },
    symptom: {
      ar: 'صوت طنين عالي بدون دوران أو دوران بطيء جدًا، وتيار فازة أو اتنين عالي. بيسخن بسرعة ولو استمر بيحرق الملف.',
      en: 'Loud humming with no rotation or very slow rotation, one or two phases drawing high current. It heats fast and will burn the winding if left.'
    },
    safety: {
      ar: 'افصل فورًا عند سماع الطنين. التشغيل على فازتين بيحرق الملف في دقائق.',
      en: 'Isolate as soon as you hear it. Running on two phases burns the winding in minutes.'
    },
    causes: [
      { ar: 'فازة ناقصة من القاطع أو الفيوز أو الكونتاكتور', en: 'A missing phase at the breaker, fuse or contactor' },
      { ar: 'كابل مقطوع أو طرف محروق في علبة التوصيل', en: 'Broken cable or a burnt terminal in the terminal box' },
      { ar: 'وصلة النجمة (U2-V2-W2) مفكوكة', en: 'A loose star link (U2-V2-W2)' },
      { ar: 'حمل ميكانيكي مقفول (فرامل مش مفتوحة)', en: 'A jammed mechanical load (brake not releasing)' }
    ],
    steps: [
      { do: { ar: 'قِس الجهد بين كل فازتين على أطراف دخل الكونتاكتور', en: 'Measure line-to-line voltage at the contactor input' }, expect: { ar: '400V ±5% على الثلاثة. واحدة صفر أو منخفضة = فازة ناقصة قبل الكونتاكتور', en: '400V ±5% on all three. One at zero or low means the phase is lost upstream' } },
      { do: { ar: 'قِس الجهد على خرج الكونتاكتور وهو مسحوب', en: 'Measure at the contactor output while it is pulled in' }, expect: { ar: 'نفس الجهد على الثلاثة. فرق = نقطة قوى محروقة', en: 'Same on all three. A difference means a burnt power contact' } },
      { do: { ar: 'قِس أوم الملفات من علبة التوصيل بعد فصل الكابلات', en: 'Measure winding resistance at the terminal box with cables off' }, expect: { ar: 'الثلاثة متساويين داخل 5%', en: 'All three equal within 5%' } },
      { do: { ar: 'افحص وصلة النجمة والفرامل', en: 'Inspect the star link and the brake' }, expect: { ar: 'الوصلة مربوطة والفرامل بتفتح كهربيًا', en: 'Link tight and the brake releases electrically' } }
    ],
    fix: {
      ar: 'أصلح الفازة أو الطرف المحروق، واربط وصلة النجمة. لو الملف اتأثر، قِس العزل والتيار بدون حمل قبل التشغيل.',
      en: 'Restore the phase or the burnt terminal and tighten the star link. If the winding took heat, check insulation and no-load current before running.'
    },
    prevention: {
      ar: 'افحص ربط أطراف القوى بعد أي سخونة، واستخدم كشف فقد فازة في الحماية.',
      en: 'Re-tighten power terminations after any heating and use phase-loss protection.'
    }
  },
  {
    id: 'mtr-earth-trip',
    equipment: 'motor',
    name: { ar: 'الموتور بيفصل الأرضي', en: 'Motor trips on earth fault' },
    symptom: {
      ar: 'القاطع التفاضلي أو حماية الأرضي بتفصل عند تشغيل الموتور أو بعد دقائق، وأحيانًا مع رِيحة شياط.',
      en: 'The earth-leakage or earth-fault protection trips when the motor starts, or after minutes, sometimes with a burning smell.'
    },
    safety: {
      ar: 'خطر صدمة كهربية. افصل وقفل، وافرغ الكابل، واستخدم ميجر بعد التأكد من فصل كل الأطراف.',
      en: 'Electric shock risk. Isolate and lock, discharge the cable, and only megger after confirming every terminal is off.'
    },
    causes: [
      { ar: 'رطوبة في علبة التوصيل أو الملف', en: 'Moisture in the terminal box or winding' },
      { ar: 'كابل متشقق أو متحشر في مدخل', en: 'Cracked cable or one pinched at the gland' },
      { ar: 'انهيار عزل بسبب حرارة أو عمر', en: 'Insulation breakdown from heat or age' },
      { ar: 'سلك متلامس مع جسم الموتور', en: 'A wire touching the motor frame' }
    ],
    steps: [
      { do: { ar: 'افصل كابلات الموتور من الكونتاكتور وقِس العزل بين كل طرف والأرضي بميجر 500V', en: 'Disconnect the motor cables at the contactor and megger each core to earth at 500V' }, expect: { ar: '> 1 MΩ. أقل من 0.5 MΩ = عزل تالف أو رطوبة', en: '> 1 MΩ. Under 0.5 MΩ means failed insulation or moisture' } },
      { do: { ar: 'افصل الكابل من ناحية الموتور وقِس الكابل لوحده', en: 'Disconnect at the motor end and megger the cable alone' }, expect: { ar: 'الكابل سليم = العطل في الموتور. الكابل تالف = العطل في الكابل', en: 'Healthy cable means the motor is at fault; a bad cable isolates the problem' } },
      { do: { ar: 'افحص علبة التوصيل للرطوبة والكربنة', en: 'Inspect the terminal box for moisture and tracking' }, expect: { ar: 'جافة ونظيفة بدون آثار شياط', en: 'Dry and clean with no tracking marks' } }
    ],
    fix: {
      ar: 'جفّف العلبة وأصلح الكابل. لو العزل أقل من 0.5 MΩ بعد التجفيف، الموتور محتاج إعادة لف أو استبدال.',
      en: 'Dry the box and repair the cable. If insulation stays below 0.5 MΩ after drying, the motor needs a rewind or replacement.'
    },
    prevention: {
      ar: 'إحكام مداخل الكابلات، وتصريف الرطوبة، وقياس العزل في الصيانة الدورية.',
      en: 'Seal the cable entries, drain moisture, and megger during scheduled service.'
    }
  },
  {
    id: 'sd-stuck-star',
    equipment: 'timer',
    name: { ar: 'ستار-دلتا مش بينتقل للدلتا', en: 'Star-delta never changes to delta' },
    symptom: {
      ar: 'الموتور بيدور على النجمي بسرعة وتيار أقل من الطبيعي وما بياخدش عزم، وبيسخن لو فضل كده. ساعات بيقف بعد زمن الانتقال.',
      en: 'The motor runs in star with low torque and current, never taking load, and heats if left. Sometimes it stops at the transition.'
    },
    safety: {
      ar: 'الانتقال بيحصل على تيار عالي. افصل القاطع قبل فحص النقاط، ومتشغلش الموتور على النجمي لفترة طويلة.',
      en: 'The transition carries high current. Isolate before checking contacts and never leave the motor running in star.'
    },
    causes: [
      { ar: 'تايمر تالف أو مدى غلط', en: 'Failed timer or wrong range' },
      { ar: 'نقطة التايمر 15/18 مش بتقفل', en: 'Timer contact 15/18 never closes' },
      { ar: 'إنترلك بين النجمي والدلتا مش بيفتح', en: 'The star/delta interlock does not release' },
      { ar: 'كونتاكتور الدلتا مش بيسحب (ملف أو دائرة)', en: 'Delta contactor does not pull in (coil or circuit)' },
      { ar: 'زمن انتقال قصير جدًا فبيقطع', en: 'Transition time so short that it cuts out' }
    ],
    steps: [
      { do: { ar: 'قِس الجهد على ملف كونتاكتور الدلتا بعد زمن الانتقال', en: 'Measure the delta contactor coil voltage after the transition time' }, expect: { ar: 'جهد التحكم كامل. صفر = المشكلة في التايمر أو الإنترلك', en: 'Full control voltage. Zero means the timer or interlock is the problem' } },
      { do: { ar: 'قِس استمرارية 15/18 في التايمر قبل وبعد الزمن', en: 'Check continuity of 15/18 on the timer before and after the delay' }, expect: { ar: 'تفتح ثم تقفل عند الزمن المضبوط', en: 'Open, then closed at the set time' } },
      { do: { ar: 'اضغط كونتاكتور الدلتا يدويًا (بعد الفصل) وافحص نقاطه', en: 'Press the delta contactor in by hand (isolated) and check its contacts' }, expect: { ar: 'النقاط بتقفل والإنترلك بيمنع النجمي', en: 'Contacts close and the interlock blocks the star contactor' } },
      { do: { ar: 'قِس الزمن الفعلي للانتقال', en: 'Time the actual transition' }, expect: { ar: '3–8 ثوان حسب الموتور والحمل (5 شائع)', en: '3–8 s depending on motor and load (5 s is common)' } }
    ],
    fix: {
      ar: 'استبدل التايمر أو اضبط الزمن، وأصلح الإنترلك أو دائرة كونتاكتور الدلتا.',
      en: 'Replace or adjust the timer, and repair the interlock or the delta contactor circuit.'
    },
    prevention: {
      ar: 'اختبر الانتقال في كل صيانة، وسجّل الزمن المضبوط على اللوحة.',
      en: 'Test the transition at every service and write the set time on the panel.'
    }
  },
  {
    id: 'dir-one-way',
    equipment: 'contactor',
    name: { ar: 'الحركة في اتجاه واحد بس', en: 'Travel works in one direction only' },
    symptom: {
      ar: 'الرفع أو الحركة بيشتغل في اتجاه وبيقف أو مش بيبدأ في الاتجاه التاني، وأحيانًا الكونتاكتور التاني بيسحب ويفصل فورًا.',
      en: 'Hoist or travel runs one way but stalls or will not start the other way; sometimes the second contactor pulls in and drops immediately.'
    },
    safety: {
      ar: 'متختبرش الاتجاهين بسرعة متتالية — لازم وقفة كاملة بينهم قبل أي فحص.',
      en: 'Do not test both directions back to back — allow a full stop between them before any check.'
    },
    causes: [
      { ar: 'نقطة الإنترلك NC للاتجاه العكسي مفتوحة', en: 'The opposite direction NC interlock is open' },
      { ar: 'حد حركة (Limit switch) في هذا الاتجاه مفتوح أو متعطل', en: 'The limit switch for that direction is open or stuck' },
      { ar: 'ملف الكونتاكتور التاني تالف', en: 'The second contactor coil has failed' },
      { ar: 'أمر الـ PLC/الجويستك مش واصل للاتجاه', en: 'The command from the PLC or joystick never reaches that direction' },
      { ar: 'إنترلك ميكانيكي مرتخي بيمنع السحب', en: 'A misadjusted mechanical interlock blocks it' }
    ],
    steps: [
      { do: { ar: 'قِس الجهد على ملف كونتاكتور الاتجاه اللي مش شغال وقت الأمر', en: 'Measure the coil voltage of the dead direction while commanding it' }, expect: { ar: 'جهد كامل = العطل ميكانيكي أو في نقاط القوى. صفر = دائرة التحكم', en: 'Full voltage means a mechanical or power-contact fault. Zero means the control circuit' } },
      { do: { ar: 'قِس استمرارية نقطة الإنترلك NC للاتجاه العكسي', en: 'Check continuity of the opposite direction NC interlock' }, expect: { ar: 'مقفولة والاتجاه العكسي مش شغال', en: 'Closed while the opposite direction is idle' } },
      { do: { ar: 'افحص حد الحركة الميكانيكي وحرك الكامة يدويًا', en: 'Inspect the mechanical limit and move the cam by hand' }, expect: { ar: 'النقطة بتتبدل مع حركة الكامة', en: 'The contact changes with the cam' } },
      { do: { ar: 'قِس أوم ملف الكونتاكتور المشكوك فيه', en: 'Measure the suspect contactor coil resistance' }, expect: { ar: 'قيمة ملف سليم وليست مفتوحة', en: 'A healthy coil value, not open' } }
    ],
    fix: {
      ar: 'اضبط أو استبدل الحد أو الإنترلك، أصلح سلك الأمر، أو استبدل الملف/الكونتاكتور.',
      en: 'Adjust or replace the limit or interlock, repair the command wire, or replace the coil/contactor.'
    },
    prevention: {
      ar: 'اختبر الحدود والإنترلك في كل صيانة، ومتعدلش الحدود من غير تسجيل.',
      en: 'Test limits and interlocks at every service, and log any limit adjustment.'
    }
  },
  {
    id: 'mcb-instant',
    equipment: 'breaker',
    name: { ar: 'القاطع يفصل فورًا عند التشغيل', en: 'Breaker trips instantly on switching on' },
    symptom: {
      ar: 'القاطع بيفصل لحظة التشغيل قبل ما الموتور يبدأ، وأحيانًا بيفصل والقاطع OFF كمان (مش بيرجع).',
      en: 'The breaker trips the instant it is switched on, before the motor starts; sometimes it will not reset at all.'
    },
    safety: {
      ar: 'قصر محتمل. افصل وأفرغ الكابلات، ومتعملش إعادة تشغيل متكررة على قصر.',
      en: 'Possible short circuit. Isolate, discharge, and do not keep resetting onto a fault.'
    },
    causes: [
      { ar: 'قصر بين فازتين أو فازة وأرضي في الكابل', en: 'Phase-to-phase or phase-to-earth short in the cable' },
      { ar: 'موتور أو حمل تالف (عزل منهار)', en: 'Failed motor or load (insulation breakdown)' },
      { ar: 'سلك مفكوك بيلامس جسم اللوحة', en: 'A loose wire touching the panel' },
      { ar: 'قاطع أصغر من تيار البدء (منحنى غلط)', en: 'Breaker undersized for inrush (wrong curve)' }
    ],
    steps: [
      { do: { ar: 'افصل الحمل وقِس العزل بين الفازات والأرضي', en: 'Disconnect the load and megger phases to earth' }, expect: { ar: 'عالي (ميجا أوم). قيمة منخفضة = عزل تالف', en: 'High (megohms). A low reading means failed insulation' } },
      { do: { ar: 'شغّل القاطع بدون حمل', en: 'Switch the breaker on with no load' }, expect: { ar: 'يفضل ON = العطل في الحمل أو الكابل', en: 'Stays ON means the fault is in the load or cable' } },
      { do: { ar: 'راجع منحنى القاطع وتصنيفه مقابل تيار البدء', en: 'Check the breaker curve and rating against inrush' }, expect: { ar: 'منحنى D أو تصنيف مناسب للموتور', en: 'A D curve or a rating that suits the motor' } }
    ],
    fix: {
      ar: 'أصلح أو استبدل الكابل/الحمل التالف، أو غيّر القاطع لمنحنى وتصنيف مناسب.',
      en: 'Repair or replace the faulty cable/load, or fit a breaker with the right curve and rating.'
    },
    prevention: {
      ar: 'فحص العزل بعد أي رطوبة أو حادث، ومراجعة التصنيف عند إضافة أحمال.',
      en: 'Megger after moisture or an incident, and re-check ratings when loads are added.'
    }
  },
  {
    id: 'rcd-nuisance',
    equipment: 'breaker',
    name: { ar: 'القاطع التفاضلي بيفصل بدون حمل', en: 'Earth-leakage breaker trips with no load' },
    symptom: {
      ar: 'RCBO أو RCD بيفصل والمعدات مفصولة أو بعد مطر، وساعات بيفصل مع تشغيل حمل معين.',
      en: 'The RCBO or RCD trips with the equipment off, after rain, or when a particular load starts.'
    },
    safety: {
      ar: 'التفاضلي بيفصل على تسريب حقيقي — متتلغيهوش. افحص التسريب بدل ما تستبدله.',
      en: 'It trips on a real leak — never bypass it. Find the leak instead of replacing it.'
    },
    causes: [
      { ar: 'رطوبة في كابل أو علبة توصيل', en: 'Moisture in a cable or junction box' },
      { ar: 'تسريب من موتور أو سخان (عزل ضعيف)', en: 'Leakage from a motor or heater (weak insulation)' },
      { ar: 'فلاتر EMC في الدرايف بتسريب طبيعي عالي', en: 'Drive EMC filters leak by design' },
      { ar: 'نيوترال مشترك بين دائرتين', en: 'Shared neutral between two circuits' }
    ],
    steps: [
      { do: { ar: 'افصل كل الأحمال وشغّل التفاضلي لوحده', en: 'Disconnect all loads and switch the device on alone' }, expect: { ar: 'يفضل ON = العطل في الحمل. بيفصل = العطل في الكابل أو الجهاز', en: 'Stays ON means the fault is in a load; trips means the cable or the device' } },
      { do: { ar: 'وصل الأحمال واحد واحد وراقب لحظة الفصل', en: 'Reconnect loads one at a time and watch when it trips' }, expect: { ar: 'الحمل اللي بيفصل معاه هو مصدر التسريب', en: 'The load that trips it is the leak' } },
      { do: { ar: 'قِس عزل الكابل والحمل بميجر', en: 'Megger the cable and the load' }, expect: { ar: 'أكبر من 1 MΩ للكابل', en: 'Above 1 MΩ for the cable' } }
    ],
    fix: {
      ar: 'جفّف أو استبدل الجزء المتسرب. لو السبب فلاتر الدرايف، راجع نوع التفاضلي (نوع B) أو قسّم الدوائر.',
      en: 'Dry or replace the leaking part. If drive filters are the cause, check for a type B device or split the circuits.'
    },
    prevention: {
      ar: 'إحكام المداخل، وتقسيم الدوائر الحساسة، وفحص العزل دوريًا.',
      en: 'Seal entries, split sensitive circuits, and megger on a schedule.'
    }
  }
];
