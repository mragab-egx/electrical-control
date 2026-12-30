/**
 * Fault library — part C: PLC, generator/ATS and crane-specific faults.
 */

export const FAULTS_C = [
  {
    id: 'plc-dead-inputs',
    equipment: 'plc',
    name: { ar: 'الـ PLC مش شايف أي مدخل', en: 'PLC sees no inputs at all' },
    symptom: {
      ar: 'كل الأزرار والحدود مش شغالة في نفس الوقت، والليدات على وحدة الإدخال مطفية، والبرنامج شغال عادي.',
      en: 'Every button and limit stops working at once, the input module LEDs are dark, and the program still runs.'
    },
    safety: {
      ar: 'الأوامر مش واصلة للـ PLC — أي حركة ممكن تحصل بدون تحكم. ثبّت الونش قبل الفحص.',
      en: 'Commands are not reaching the PLC, so motion can happen uncontrolled. Secure the crane before testing.'
    },
    causes: [
      { ar: 'تغذية 24V للوحدة ناقصة أو فيوز محروق', en: 'Missing 24V module supply or a blown fuse' },
      { ar: 'المشترك M (0V) مش موصول', en: 'The shared M (0V) is not connected' },
      { ar: 'الوحدة مش متعرّفة في الـ hardware configuration', en: 'The module is missing from the hardware configuration' },
      { ar: 'كابل الـ backplane أو الوحدة تالفة', en: 'Backplane connector or the module has failed' }
    ],
    steps: [
      { do: { ar: 'قِس 24V بين L+ و M على الوحدة', en: 'Measure 24V across L+ and M at the module' }, expect: { ar: '24V ±10%. صفر = تغذية أو فيوز', en: '24V ±10%. Zero means supply or fuse' } },
      { do: { ar: 'قِس الجهد بين طرف المدخل والمشترك M', en: 'Measure between an input terminal and the M common' }, expect: { ar: '24V عند تفعيل الحساس', en: '24V when the sensor is active' } },
      { do: { ar: 'راجع ليدات الوحدة وحالة SF في TIA Portal', en: 'Check module LEDs and SF state in TIA Portal' }, expect: { ar: 'SF مطفية والوحدة متعرّفة', en: 'SF off and the module recognised' } }
    ],
    fix: {
      ar: 'أعد التغذية أو المشترك، استبدل الفيوز، أو صحّح إعداد الوحدة في المشروع.',
      en: 'Restore the supply or the common, replace the fuse, or correct the module in the project.'
    },
    prevention: {
      ar: 'تسمية الفيوزات والمشتركات، وفحص التغذية في كل صيانة.',
      en: 'Label fuses and commons, and check the supply at every service.'
    }
  },
  {
    id: 'plc-stuck-input',
    equipment: 'plc',
    name: { ar: 'مدخل في الـ PLC ثابت ON', en: 'A PLC input stuck ON' },
    symptom: {
      ar: 'حركة أو تصريح شغال دايمًا، الليد مضيء بدون ما حد يضغط، والماكينة مش بتقف أو بتشتغل لوحدها.',
      en: 'A movement or permission stays on, the LED is lit with nothing pressed, and the machine will not stop or starts by itself.'
    },
    safety: {
      ar: 'خطورة حركة غير متوقعة. افصل القاطع قبل فحص الأسلاك.',
      en: 'Risk of unexpected motion. Isolate before checking wiring.'
    },
    causes: [
      { ar: 'قصر بين سلك الإشارة و24V', en: 'Short between the signal wire and 24V' },
      { ar: 'نقطة NC ملحومة في الزر أو الحد', en: 'Welded NC contact in the button or limit' },
      { ar: 'تسريب من كابل طويل أو رطوبة', en: 'Leakage on a long cable, or moisture' },
      { ar: 'مدخل الوحدة تالف', en: 'The input channel has failed' }
    ],
    steps: [
      { do: { ar: 'افصل سلك الإشارة من طرف المدخل وراقب الليد', en: 'Disconnect the signal wire from the terminal and watch the LED' }, expect: { ar: 'الليد يطفي = العطل في الأسلاك. يفضل مضيء = المدخل تالف', en: 'LED goes out means wiring; stays lit means the channel failed' } },
      { do: { ar: 'قِس الجهد على طرف المدخل بعد الفصل', en: 'Measure the terminal voltage after disconnecting' }, expect: { ar: 'صفر. أي جهد = تسريب أو قصر خارجي', en: 'Zero. Any voltage means an external short or leakage' } },
      { do: { ar: 'قِس استمرارية سلك الإشارة مع 24V', en: 'Check continuity between the signal wire and 24V' }, expect: { ar: 'مفيش استمرارية', en: 'No continuity' } }
    ],
    fix: {
      ar: 'أصلح القصر أو استبدل النقطة التالفة. لو المدخل نفسه تالف، انقل الإشارة لمدخل احتياطي وعدّل البرنامج.',
      en: 'Clear the short or replace the failed contact. If the channel itself is dead, move the signal to a spare input and update the program.'
    },
    prevention: {
      ar: 'فصل كابلات الإشارة عن كابلات القوى، وإحكام المداخل ضد الرطوبة.',
      en: 'Route signal cables away from power cables and seal entries against moisture.'
    }
  },
  {
    id: 'plc-analog-zero',
    equipment: 'sensor',
    name: { ar: 'مدخل أنالوج بيقرأ صفر أو قيمة ثابتة', en: 'Analogue input reads zero or a fixed value' },
    symptom: {
      ar: 'قيمة الوزن أو الضغط أو الحرارة ثابتة على صفر أو رقم غريب، والحساس نفسه شكله شغال.',
      en: 'Weight, pressure or temperature sits at zero or an odd fixed number, while the sensor itself looks fine.'
    },
    safety: {
      ar: 'قراءة خاطئة للوزن أو الحمل ممكن تمنع حماية الـ SOS. متعتمدش على قراءة مش متأكد منها.',
      en: 'A wrong load reading can defeat SOS protection. Do not rely on a value you have not verified.'
    },
    causes: [
      { ar: 'حلقة 4–20mA مفتوحة أو الحساس مش متغذي', en: 'Open 4–20mA loop or an unpowered sensor' },
      { ar: 'قناة أو طرف غلط في الوحدة', en: 'Wrong channel or terminal' },
      { ar: 'الحساس 2-wire وموصول 4-wire أو العكس', en: 'A 2-wire sensor wired as 4-wire, or the reverse' },
      { ar: 'تحجيم البرنامج غلط (NORM_X/SCALE_X)', en: 'Wrong scaling in the program (NORM_X/SCALE_X)' }
    ],
    steps: [
      { do: { ar: 'قِس تيار الحلقة على التوالي بالأفوميتر (mA)', en: 'Measure the loop current in series (mA)' }, expect: { ar: 'بين 4 و20mA. صفر = حلقة مفتوحة أو تغذية', en: 'Between 4 and 20mA. Zero means an open loop or supply' } },
      { do: { ar: 'قِس جهد التغذية على الحساس', en: 'Measure the sensor supply' }, expect: { ar: '24V ±10%', en: '24V ±10%' } },
      { do: { ar: 'راقب القناة في TIA (Monitor) وأنت بتغيّر القيمة', en: 'Watch the channel in TIA monitor while changing the value' }, expect: { ar: 'الأرقام بتتغير من 0 لـ 27648 تقريبًا', en: 'Counts move from 0 towards 27648' } }
    ],
    fix: {
      ar: 'أصلح الحلقة أو التغذية، اضبط القناة والتحجيم، ولو الحساس تالف استبدله. تحقق من القراءة بقياس مستقل.',
      en: 'Repair the loop or supply, correct the channel and scaling, and replace a failed sensor. Confirm the reading with an independent measurement.'
    },
    prevention: {
      ar: 'تسمية القنوات، وتسجيل المدى والتحجيم، وفحص الحلقة دوريًا.',
      en: 'Label channels, record range and scaling, and check the loop on a schedule.'
    }
  },
  {
    id: 'gen-no-voltage',
    equipment: 'generator',
    name: { ar: 'المولد بيدور ومفيش جهد', en: 'Generator runs but produces no voltage' },
    symptom: {
      ar: 'الديزل بيدور على 1500 لفة والتردد موجود، لكن الجهد صفر أو بضع عشرات من الفولت.',
      en: 'The engine runs at 1500 rpm and frequency is there, but voltage is zero or a few tens of volts.'
    },
    safety: {
      ar: 'افصل الحمل والقاطع قبل أي فحص. الجهد ممكن يظهر فجأة عند الإثارة.',
      en: 'Disconnect the load and open the breaker before testing. Voltage can appear suddenly when excitation returns.'
    },
    causes: [
      { ar: 'فقد المغناطيسية المتبقية (المولد واقف من مدة)', en: 'Lost residual magnetism (set idle for long)' },
      { ar: 'AVR تالف أو فيوز القياس محروق', en: 'Failed AVR or a blown sensing fuse' },
      { ar: 'ديودات دوارة تالفة', en: 'Failed rotating diodes' },
      { ar: 'ملف الإثارة مفتوح أو الفرش مهترية', en: 'Open exciter field or worn brushes' }
    ],
    steps: [
      { do: { ar: 'قِس جهد الخرج على U-V و V-W و W-U', en: 'Measure output U-V, V-W, W-U' }, expect: { ar: '400V. صفر = مفيش إثارة', en: '400V. Zero means no excitation' } },
      { do: { ar: 'قِس جهد الإثارة على F+/F−', en: 'Measure excitation on F+/F−' }, expect: { ar: 'DC منخفض عند الإثارة. صفر = AVR أو ملف مفتوح', en: 'Low DC when excited. Zero means AVR or an open field' } },
      { do: { ar: 'افحص فيوز قياس AVR وأطرافه', en: 'Check the AVR sensing fuse and its terminations' }, expect: { ar: 'سليم ومتوصل', en: 'Intact and connected' } },
      { do: { ar: 'قِس أوم ملف الإثارة والديودات', en: 'Measure the exciter resistance and diodes' }, expect: { ar: 'قيمة ثابتة، والدايود في اتجاه واحد', en: 'A steady value, and each diode conducts one way' } }
    ],
    fix: {
      ar: 'أعد مغنطة المولد (field flashing) حسب دليل الشركة، أو استبدل AVR/الديودات. المغنطة بتتعمل ببطارية أو مصدر DC صغير للحظات فقط ومع فصل الحمل.',
      en: 'Flash the field as the maker instructs, or replace the AVR/diodes. Flashing uses a battery or small DC source for a moment only, with the load off.'
    },
    prevention: {
      ar: 'تشغيل المولد تحت حمل خفيف دوريًا، وتغطية الملفات ضد الرطوبة.',
      en: 'Run the set on light load regularly and keep the windings dry.'
    }
  },
  {
    id: 'gen-hunting',
    equipment: 'generator',
    name: { ar: 'جهد المولد بيتذبذب', en: 'Generator voltage hunts' },
    symptom: {
      ar: 'اللمبات بتومض والجهد بيتأرجح بين 370 و420 فولت، وأحيانًا التردد كمان بيتغير مع تغير الحمل.',
      en: 'Lamps flicker and voltage swings between about 370V and 420V; frequency also moves as load changes.'
    },
    safety: {
      ar: 'التذبذب بيضر الأحمال الحساسة والدرايفات. شيل الأحمال الحساسة قبل الضبط.',
      en: 'Hunting damages sensitive loads and drives. Take sensitive loads off before adjusting.'
    },
    causes: [
      { ar: 'ضبط الاستقرار (stability) في AVR غلط', en: 'AVR stability set wrong' },
      { ar: 'حمل متغير بسرعة أو حمل غير متزن', en: 'Fast-changing or unbalanced load' },
      { ar: 'سرعة المحرك غير ثابتة (حاكم الديزل)', en: 'Engine speed not steady (governor)' },
      { ar: 'توصيلات AVR مرتخية أو قياس غلط', en: 'Loose AVR connections or wrong sensing' }
    ],
    steps: [
      { do: { ar: 'قِس التردد والجهد بدون حمل لمدة دقيقة', en: 'Measure frequency and voltage off load for a minute' }, expect: { ar: '50Hz ±0.2 و400V ثابت. تذبذب بدون حمل = AVR أو حاكم', en: '50Hz ±0.2 and a steady 400V. Hunting off load means AVR or governor' } },
      { do: { ar: 'راجع أطراف قياس AVR والفيوز', en: 'Check the AVR sensing terminals and fuse' }, expect: { ar: 'مربوطة وسليمة', en: 'Tight and intact' } },
      { do: { ar: 'اضبط الاستقرار بخطوات صغيرة وراقب', en: 'Adjust stability in small steps and watch' }, expect: { ar: 'الجهد بيثبت والتذبذب بيقل', en: 'Voltage settles and the swing reduces' } }
    ],
    fix: {
      ar: 'اضبط AVR على الحمل الفعلي، أو أصلح حاكم الديزل لو السرعة مش ثابتة.',
      en: 'Set the AVR for the real load, or repair the governor if speed is not steady.'
    },
    prevention: {
      ar: 'تسجيل ضبط AVR بعد أي تعديل، وفحص السرعة والتردد دوريًا.',
      en: 'Record the AVR settings after any change and check speed and frequency regularly.'
    }
  },
  {
    id: 'ats-no-transfer',
    equipment: 'generator',
    name: { ar: 'الـ ATS مش بينقل على المولد', en: 'ATS does not transfer to the generator' },
    symptom: {
      ar: 'الكهرباء قطعت والمولد اشتغل، لكن الـ ATS فضل على الشبكة أو نقل ورجع، والأحمال مش مغذاة.',
      en: 'Mains fails and the set starts, but the ATS stays on mains or transfers and returns; loads stay dead.'
    },
    safety: {
      ar: 'التزامن والتبديل تحت حمل خطر. اشتغل مع فصل الأحمال لو ممكن.',
      en: 'Switching under load is risky. Work with the load off where possible.'
    },
    causes: [
      { ar: 'إشارة بدء المولد أو إشارة الجهد السليم مش واصلة للـ ATS', en: 'Start signal or healthy-voltage signal not reaching the ATS' },
      { ar: 'ريلاي مراقبة الجهد/التردد مضبوط غلط', en: 'Voltage/frequency monitor relay set wrong' },
      { ar: 'ميكانيزم التحويل أو ملف التحويل تالف', en: 'Transfer mechanism or its coil has failed' },
      { ar: 'قفل ميكانيكي أو إنترلك بين المصدرين', en: 'Mechanical lock or interlock between sources' },
      { ar: 'تغذية التحكم للـ ATS ناقصة', en: 'ATS control supply missing' }
    ],
    steps: [
      { do: { ar: 'قِس جهد التحكم على لوحة الـ ATS', en: 'Measure control voltage at the ATS panel' }, expect: { ar: 'موجود وثابت على المصدرين', en: 'Present and steady from both sources' } },
      { do: { ar: 'قِس جهد وتردد المولد على مدخل الـ ATS', en: 'Measure generator voltage and frequency at the ATS input' }, expect: { ar: '400V و50Hz قبل أمر النقل', en: '400V and 50Hz before the transfer command' } },
      { do: { ar: 'راقب إشارة أمر النقل وحالة ريلاي المراقبة', en: 'Watch the transfer command and the monitor relay state' }, expect: { ar: 'أمر موجود والريلاي مسحوب', en: 'Command present and the relay picked up' } },
      { do: { ar: 'جرّب التحويل اليدوي (لو اللوحة بتسمح)', en: 'Try a manual transfer if the panel allows' }, expect: { ar: 'الميكانيزم بيتحرك بسلاسة', en: 'The mechanism moves freely' } }
    ],
    fix: {
      ar: 'أصلح سلك الإشارة أو اضبط ريلاي المراقبة، واستبدل ملف/ميكانيزم التحويل التالف.',
      en: 'Repair the signal wiring or set the monitor relay, and replace the failed transfer coil or mechanism.'
    },
    prevention: {
      ar: 'اختبار ATS شهريًا بدون حمل، وتسجيل زمن النقل.',
      en: 'Test the ATS monthly off load and log the transfer time.'
    }
  },
  {
    id: 'spreader-can',
    equipment: 'plc',
    name: { ar: 'السبريدر بيدي عطل CAN', en: 'Spreader reports a CAN fault' },
    symptom: {
      ar: 'السبريدر مش بيفتح أو مش بيقفل، أو بيعمل حركة ناقصة، وإشارة عطل على شاشة الكابينة. تلاقي أطراف CAN مش متزامنة.',
      en: 'The spreader will not open or close, or performs a partial movement, with a fault on the cabin display. CAN nodes look out of sync.'
    },
    safety: {
      ar: 'السبريدر ممكن يفتح فجأة. ابعد عن منطقة الأقفال قبل الفحص.',
      en: 'The spreader can open unexpectedly. Keep clear of the twistlocks before testing.'
    },
    causes: [
      { ar: 'مقاومة نهاية الخط (Termination) ناقصة أو زيادة', en: 'Missing or extra CAN termination resistor' },
      { ar: 'كابل CAN مقطوع أو موصل مبلول', en: 'Broken CAN cable or a wet connector' },
      { ar: 'عقدة (Node) بتعمل تشويش أو بتفصل الخط', en: 'A node pulling the bus down' },
      { ar: 'تغذية 24V لعقدة على السبريدر ناقصة', en: 'Missing 24V to one node on the spreader' }
    ],
    steps: [
      { do: { ar: 'قِس مقاومة CAN H–CAN L بعد فصل التغذية', en: 'Measure CAN H–CAN L with the supply off' }, expect: { ar: 'حوالي 60Ω (مقاومتين 120Ω). 120Ω = واحدة ناقصة، و40Ω = زيادة', en: 'About 60Ω (two 120Ω resistors). 120Ω means one missing, 40Ω means an extra one' } },
      { do: { ar: 'قِس 24V على كل عقدة على السبريدر', en: 'Measure 24V at each node on the spreader' }, expect: { ar: '24V على الكل', en: '24V at all of them' } },
      { do: { ar: 'افصل العقد واحدة واحدة وراقب الخط', en: 'Disconnect nodes one at a time and watch the bus' }, expect: { ar: 'الخط بيرجع سليم لما العقدة التالفة تتفصل', en: 'The bus recovers when the faulty node is removed' } },
      { do: { ar: 'افحص الموصلات للرطوبة والأطراف الملتوية', en: 'Inspect connectors for moisture and bent pins' }, expect: { ar: 'جافة والأطراف سليمة', en: 'Dry with straight pins' } }
    ],
    fix: {
      ar: 'ركّب المقاومة الصح، أصلح الكابل أو الموصل، واستبدل العقدة التالفة.',
      en: 'Fit the correct termination, repair the cable or connector, and replace the failed node.'
    },
    prevention: {
      ar: 'إحكام موصلات السبريدر ضد المطر، وفحص المقاومة عند أي عطل اتصال.',
      en: 'Seal spreader connectors against rain and check termination resistance at any comms fault.'
    }
  },
  {
    id: 'sos-false-trip',
    equipment: 'sensor',
    name: { ar: 'نظام Snag Overload بيفصل بدون حمل', en: 'Snag overload trips with no load' },
    symptom: {
      ar: 'الرفع بيفصل أثناء الحركة العادية أو عند بدء الرفع، وإشارة SOS على الشاشة، مع إن الحمل أقل من المسموح.',
      en: 'Hoist stops during normal travel or at lift-off, SOS shows on the display, although the load is below the limit.'
    },
    safety: {
      ar: 'تعطيل حماية SOS خطر — متعملوش. افحص واختبر بحمل معروف.',
      en: 'Never defeat SOS protection. Test with a known load.'
    },
    causes: [
      { ar: 'ضبط حد SOS أقل من اللازم أو انحراف في خلية الحمل', en: 'SOS threshold set too low or load cell drift' },
      { ar: 'خلية الحمل أو كابلها متأثر بحرارة أو رطوبة', en: 'Load cell or its cable affected by heat or moisture' },
      { ar: 'اهتزاز أو تسارع بيقرأ كحمل زائد لحظي', en: 'Vibration or acceleration read as a momentary overload' },
      { ar: 'إشارة 4–20mA مش ثابتة (توصيل أو شيلد)', en: 'Unstable 4–20mA (wiring or shield)' }
    ],
    steps: [
      { do: { ar: 'قِس إشارة خلية الحمل بدون حمل', en: 'Measure the load cell signal with no load' }, expect: { ar: 'قيمة الصفر المسجلة في الضبط، ثابتة', en: 'The zero value recorded at setup, steady' } },
      { do: { ar: 'قِس الإشارة مع حمل معروف وقارن', en: 'Measure with a known load and compare' }, expect: { ar: 'خطية مع الوزن. الانحراف = خلية أو تحجيم', en: 'Linear with weight. A drift means cell or scaling' } },
      { do: { ar: 'راجع حد SOS المسجل وقارنه بحمولة الونش', en: 'Check the recorded SOS threshold against the crane rating' }, expect: { ar: 'الحد أقل من الحمل الأقصى المسموح بهامش منطقي', en: 'The limit sits below the rated load by a sensible margin' } },
      { do: { ar: 'افحص كابل الخلية والشيلد وحرارة المكان', en: 'Inspect the cell cable, shield and local heat' }, expect: { ar: 'سليم وبعيد عن الحرارة والتشويش', en: 'Healthy and away from heat and interference' } }
    ],
    fix: {
      ar: 'أعد معايرة الصفر والحد حسب دليل النظام، وأصلح الكابل أو الخلية. ممنوع رفع الحد بدون معايرة موثقة.',
      en: 'Re-zero and re-set the threshold per the system manual, and repair the cable or cell. Never raise the limit without a documented calibration.'
    },
    prevention: {
      ar: 'معايرة دورية، وتظبيط الحد بعد أي تغيير في السبريدر أو الحبال.',
      en: 'Calibrate on schedule and re-check the limit after any spreader or rope change.'
    }
  }
];
