/**
 * Fault library — part B: drives and feedback.
 */

export const FAULTS_B = [
  {
    id: 'vfd-f0001',
    equipment: 'vfd',
    name: { ar: 'الدرايف بيدي F0001 Overcurrent عند البدء', en: 'Drive trips F0001 overcurrent on start' },
    symptom: {
      ar: 'الدرايف بيفصل فور إعطاء أمر التشغيل أو بعد لحظة، وكود F0001 (تيار زائد) مسجل. ساعات بيبدأ وبيفصل مع أول حركة حمل.',
      en: 'The drive trips immediately after the run command, with F0001 (overcurrent) logged. Sometimes it starts and trips on the first load movement.'
    },
    safety: {
      ar: 'باص DC بيفضل مشحون. افصل واستنى 5 دقائق وقِس الجهد بين DCP و DCN قبل أي لمس.',
      en: 'The DC bus stays charged. Isolate, wait 5 minutes, and measure DCP–DCN before touching anything.'
    },
    causes: [
      { ar: 'قصر في كابل الموتور أو الموتور نفسه', en: 'Short in the motor cable or the motor' },
      { ar: 'زمن تسريع قصير جدًا مع حمل تقيل', en: 'Ramp-up time too short for the load' },
      { ar: 'بيانات الموتور غلط (تيار/قدرة/أقطاب)', en: 'Wrong motor data (current, power, poles)' },
      { ar: 'حمل ميكانيكي مقفول (فرملة أو عجلة)', en: 'Jammed mechanical load (brake or wheel)' },
      { ar: 'وحدة قدرة تالفة بعد حادث قصر سابق', en: 'Power stage damaged after an earlier short' }
    ],
    steps: [
      { do: { ar: 'اقرأ كود العطل وقيم اللحظة من الدرايف (r0949 / r0027)', en: 'Read the fault code and the captured values (r0949 / r0027)' }, expect: { ar: 'تيار الفصل أعلى بكتير من المقنن = قصر أو بدء ثقيل', en: 'Trip current far above rated means a short or a heavy start' } },
      { do: { ar: 'افصل كابلات الموتور من الدرايف وقِس العزل بين الفازات والأرضي', en: 'Disconnect the motor cables at the drive and megger phases to earth' }, expect: { ar: '> 1 MΩ. أقل = كابل أو موتور تالف', en: '> 1 MΩ. Lower means a bad cable or motor' } },
      { do: { ar: 'شغّل الدرايف بدون موتور (لو مسموح) أو على حمل خفيف', en: 'Run the drive with no motor (if allowed) or on a light load' }, expect: { ar: 'لو ما فصلش = العطل خارج الدرايف', en: 'No trip means the fault is outside the drive' } },
      { do: { ar: 'راجع p0305 و p0307 و p0311 وزمن التسريع p1120', en: 'Check p0305, p0307, p0311 and ramp-up p1120' }, expect: { ar: 'مطابقة للوحة الموتور وزمن مناسب للحمل', en: 'Matching the nameplate, with a ramp that suits the load' } }
    ],
    fix: {
      ar: 'أصلح الكابل أو الموتور، صحّح بيانات الموتور، وزد زمن التسريع. لو الدرايف بيفصل بدون موتور، وحدة القدرة محتاجة استبدال.',
      en: 'Repair the cable or motor, correct the motor data, and lengthen the ramp. If it trips with no motor, the power stage needs replacement.'
    },
    prevention: {
      ar: 'بيانات موتور صحيحة من البداية، وفحص عزل قبل التوصيل، وزمن تسريع مناسب للحمل.',
      en: 'Enter correct motor data, megger before connecting, and set a ramp that suits the load.'
    }
  },
  {
    id: 'vfd-f0002',
    equipment: 'vfd',
    name: { ar: 'الدرايف بيدي F0002 Overvoltage وقت التنزيل', en: 'Drive trips F0002 overvoltage when lowering' },
    symptom: {
      ar: 'الفصل بيحصل مع إنزال حمل تقيل أو عند التوقف المفاجئ. كود F0002 (جهد باص عالي).',
      en: 'Trips when lowering a heavy load or on a fast stop, with F0002 (DC bus overvoltage).'
    },
    safety: {
      ar: 'الجهد العالي على الباص خطر. افصل واستنى التفريغ قبل فحص مقاومة الفرملة.',
      en: 'The high bus voltage is dangerous. Isolate and let it discharge before checking the braking resistor.'
    },
    causes: [
      { ar: 'زمن تباطؤ قصير والحمل بيدفع الموتور', en: 'Deceleration too short with an overhauling load' },
      { ar: 'مقاومة الفرملة مفتوحة أو مش موصولة', en: 'Braking resistor open or not connected' },
      { ar: 'وحدة الفرملة (chopper) تالفة', en: 'Failed braking chopper' },
      { ar: 'جهد تغذية أعلى من المدى', en: 'Supply voltage above the drive range' }
    ],
    steps: [
      { do: { ar: 'قِس جهد الدخل بين الفازات', en: 'Measure the incoming line voltages' }, expect: { ar: '400V ±10% ومتساوي', en: '400V ±10% and balanced' } },
      { do: { ar: 'قِس مقاومة الفرملة بعد فصلها', en: 'Measure the braking resistor disconnected' }, expect: { ar: 'قيمة اللوحة (عشرات الأوم). ∞ = مفتوحة', en: 'The plate value (tens of ohms). ∞ means open' } },
      { do: { ar: 'زد زمن التباطؤ p1121 تدريجيًا وجرّب', en: 'Increase decel time p1121 gradually and retest' }, expect: { ar: 'الفصل بيختفي = السبب زمن التباطؤ', en: 'The trip clears means the ramp was the cause' } },
      { do: { ar: 'راقب r0026 (جهد الباص) أثناء التنزيل', en: 'Watch r0026 (DC bus) during lowering' }, expect: { ar: 'أقل من حد الفصل (حوالي 800V لفئة 400V)', en: 'Below the trip threshold (around 800V for a 400V class)' } }
    ],
    fix: {
      ar: 'أصلح أو استبدل مقاومة الفرملة، أو امدد زمن التباطؤ. لو الباص بيطلع بسرعة بدون حمل، افحص الـ chopper.',
      en: 'Repair or replace the braking resistor, or extend the decel ramp. If the bus climbs fast with no load, check the chopper.'
    },
    prevention: {
      ar: 'راجع مقاومة الفرملة وحرارتها دوريًا، واضبط التباطؤ على الحمل الحقيقي.',
      en: 'Check the braking resistor and its heat at every service, and set the ramp to the real load.'
    }
  },
  {
    id: 'vfd-f0003',
    equipment: 'vfd',
    name: { ar: 'الدرايف بيدي F0003 Undervoltage', en: 'Drive trips F0003 undervoltage' },
    symptom: {
      ar: 'الدرايف بيفصل وقت بدء حركة أو سحب حمل، وأحيانًا مع تشغيل رافعة تانية على نفس الباص. كود F0003.',
      en: 'Trips when a movement starts or a load is lifted, sometimes when another crane on the same bus starts. Code F0003.'
    },
    safety: {
      ar: 'هبوط التغذية ممكن يسبب حركة غير متوقعة عند الرجوع. ثبّت الحمل قبل التجربة.',
      en: 'A supply dip can cause unexpected motion on recovery. Secure the load before testing.'
    },
    causes: [
      { ar: 'هبوط جهد التغذية عند البدء (كابل طويل أو مقطع صغير)', en: 'Supply dip on start (long cable or undersized conductor)' },
      { ar: 'فازة ناقصة على دخل الدرايف', en: 'A missing input phase' },
      { ar: 'شوكة الدخل (line reactor) أو فيوز تالف', en: 'Failed line reactor or fuse' },
      { ar: 'مقاومة أطراف مرتخية بتسخن', en: 'Loose terminations heating up' }
    ],
    steps: [
      { do: { ar: 'قِس جهد الدخل على الثلاثة أثناء بدء الحركة', en: 'Measure the three input voltages while the movement starts' }, expect: { ar: 'ما ينزلش تحت 360V. هبوط كبير = تغذية ضعيفة', en: 'Must not fall below 360V. A big dip means a weak supply' } },
      { do: { ar: 'قِس الجهد على أطراف الدرايف مباشرة', en: 'Measure right at the drive terminals' }, expect: { ar: 'نفس جهد اللوحة. فرق = كابل أو طرف مرتخي', en: 'Same as the panel. A difference means cable or a loose terminal' } },
      { do: { ar: 'راجع سجل الأعطال: متكرر مع حركة معينة؟', en: 'Read the fault log: does it always follow one movement?' }, expect: { ar: 'لو مع حركة واحدة، افحص كابل الدرايف ده', en: 'If it follows one movement, check that drive feed' } }
    ],
    fix: {
      ar: 'اربط الأطراف، أصلح الفازة، أو قوّي التغذية. لو الهبوط من الشبكة، راجع إعدادات undervoltage أو أضف خطوة تشغيل ناعم.',
      en: 'Tighten terminations, restore the phase, or improve the feed. If the dip is on the network, review the undervoltage settings or soften the start.'
    },
    prevention: {
      ar: 'فحص أطراف الدخل حراريًا، وتسجيل الأعطال مع الحركة اللي بتحصل معاها.',
      en: 'Thermally check input terminations and log faults against the movement that caused them.'
    }
  },
  {
    id: 'vfd-f0011',
    equipment: 'vfd',
    name: { ar: 'الدرايف بيدي F0011 حرارة موتور', en: 'Drive trips F0011 motor overtemperature' },
    symptom: {
      ar: 'الفصل بيحصل بعد شغل متواصل أو رفع متكرر، والموتور سخن. الكود F0011 أو تحذير A0791 حسب العائلة.',
      en: 'Trips after continuous work or repeated lifts, motor hot. Code F0011 (or an A0791 warning, family dependent).'
    },
    safety: {
      ar: 'متلمسش الموتور السخن. افصل واستنى التبريد.',
      en: 'Do not touch a hot motor. Isolate and let it cool.'
    },
    causes: [
      { ar: 'حمل زائد مستمر أو تشغيل متكرر أسرع من خدمة الموتور', en: 'Sustained overload or cycling faster than the motor duty allows' },
      { ar: 'تهوية الموتور مسدودة أو مروحة تالفة', en: 'Blocked motor cooling or a failed fan' },
      { ar: 'نموذج I²t مضبوط أقل من الواقع', en: 'The I²t model set tighter than reality' },
      { ar: 'حرارة محيط عالية أو موتور في مكان مقفول', en: 'High ambient temperature or an enclosed motor' }
    ],
    steps: [
      { do: { ar: 'قِس تيار الخرج r0027 تحت الحمل', en: 'Measure output current r0027 under load' }, expect: { ar: 'أقل من تيار اللوحة. أعلى = حمل زائد حقيقي', en: 'Below the nameplate. Higher means a real overload' } },
      { do: { ar: 'قِس حرارة الموتور بعد 30 دقيقة تشغيل', en: 'Measure motor temperature after 30 minutes of running' }, expect: { ar: 'الزيادة فوق المحيط أقل من تصنيف العزل (F = 105K)', en: 'Rise above ambient under the insulation class (F = 105K)' } },
      { do: { ar: 'افحص مروحة الموتور ومسارات الهواء', en: 'Check the motor fan and air path' }, expect: { ar: 'مروحة سليمة والزعانف نظيفة', en: 'Fan intact and fins clean' } }
    ],
    fix: {
      ar: 'خفّف الحمل أو زوّد فترات الراحة، نظّف التهوية، واضبط p0640 بما يطابق الموتور. لو الموتور سخن والتيار طبيعي، افحص الجهد غير المتماثل.',
      en: 'Reduce load or add rest time, clean the cooling, and set p0640 to suit the motor. If the motor is hot at normal current, check voltage unbalance.'
    },
    prevention: {
      ar: 'مراقبة الحرارة والتيار في كل وردية، وتنظيف زعانف التبريد دوريًا.',
      en: 'Watch temperature and current each shift, and clean the cooling fins on a schedule.'
    }
  },
  {
    id: 'vfd-f0070',
    equipment: 'plc',
    name: { ar: 'الدرايف بيدي F0070 انقطاع الاتصال مع الـ PLC', en: 'Drive trips F0070, PLC communication lost' },
    symptom: {
      ar: 'الدرايف بيفصل ويظهر F0070 (telegram timeout). الحركة بتقف فجأة وأحيانًا بترجع لوحدها بعد ثواني.',
      en: 'The drive trips with F0070 (telegram timeout). The movement stops suddenly and sometimes recovers by itself after seconds.'
    },
    safety: {
      ar: 'الحركة بتقف فجأة — تأكد إن الحمل مش معلق قبل التجربة.',
      en: 'Movement stops without warning — make sure the load is not suspended before testing.'
    },
    causes: [
      { ar: 'كابل PROFIBUS/PROFINET مفكوك أو تالف', en: 'Loose or damaged PROFIBUS/PROFINET cable' },
      { ar: 'محطة الـ PLC متوقفة أو في STOP', en: 'The PLC station is down or in STOP' },
      { ar: 'اسم/عنوان المحطة غلط بعد تغيير', en: 'Wrong device name or address after a change' },
      { ar: 'تشويش على الكابل أو شيلد مش متوصل', en: 'Interference on the cable or an unbonded shield' }
    ],
    steps: [
      { do: { ar: 'افحص ليدات الاتصال على الدرايف ووحدة الـ PLC', en: 'Check the link LEDs on the drive and the PLC module' }, expect: { ar: 'ليد أخضر ثابت. أحمر أو مطفي = مفيش اتصال', en: 'Steady green. Red or off means no link' } },
      { do: { ar: 'راجع حالة المحطة في TIA Portal (Online)', en: 'Check the station state online in TIA Portal' }, expect: { ar: 'المحطة متاحة بدون أخطاء bus', en: 'Station reachable with no bus errors' } },
      { do: { ar: 'افحص الكابل والموصل (خصوصًا الطرف المتحرك على الونش)', en: 'Inspect the cable and connector (especially the moving parts on a crane)' }, expect: { ar: 'الموصل مقفول والشيلد متوصل', en: 'Connector latched and shield bonded' } },
      { do: { ar: 'راجع زمن المراقبة p2040 في الدرايف', en: 'Check the watchdog time p2040 on the drive' }, expect: { ar: 'مناسب لدورة الـ PLC (غالبًا 100–500ms)', en: 'Suits the PLC cycle (often 100–500ms)' } }
    ],
    fix: {
      ar: 'أعد ربط الكابل أو استبدله، صحّح الاسم/العنوان، وثبّت الشيلد. لو متكرر مع اهتزاز، استخدم كابل متحرك مناسب.',
      en: 'Reseat or replace the cable, correct the name/address, and bond the shield. If it repeats with vibration, fit a proper trailing cable.'
    },
    prevention: {
      ar: 'كابلات اتصال مناسبة للحركة، وفحص الموصلات دوريًا، وتسجيل الأعطال مع الحركة.',
      en: 'Use cables rated for movement, inspect connectors on a schedule, and log faults against the movement.'
    }
  },
  {
    id: 'vfd-wont-run',
    equipment: 'vfd',
    name: { ar: 'الدرايف جاهز ومش بيدور', en: 'Drive is ready but will not run' },
    symptom: {
      ar: 'الشاشة بتقول Ready، مفيش عطل، لكن أمر التشغيل مش بيعمل حاجة. ساعات بيدور لحظة ويقف.',
      en: 'The display says Ready with no fault, but the run command does nothing. Sometimes it turns briefly and stops.'
    },
    safety: {
      ar: 'لو الحركة بدأت فجأة أثناء الفحص، ابعد عن الأجزاء المتحركة.',
      en: 'If the movement starts unexpectedly during testing, keep clear of moving parts.'
    },
    causes: [
      { ar: 'أمر التشغيل مش واصل (DI أو اتصال PLC)', en: 'The run command never arrives (DI or PLC link)' },
      { ar: 'سلسلة الأمان مفتوحة (E-stop، حد، سبريدر، SOS)', en: 'The safety chain is open (E-stop, limit, spreader, SOS)' },
      { ar: 'OFF2/OFF3 مفعّل أو إشارة إيقاف واقفة', en: 'OFF2/OFF3 active or a stop signal held' },
      { ar: 'مرجع السرعة صفر (AI أو قيمة من الـ PLC)', en: 'Speed reference at zero (AI or a PLC value)' }
    ],
    steps: [
      { do: { ar: 'راقب حالة المداخل الرقمية في الدرايف (r0722)', en: 'Watch the digital input states on the drive (r0722)' }, expect: { ar: 'مدخل التشغيل بيتغير عند الأمر', en: 'The run input changes when commanded' } },
      { do: { ar: 'قِس الجهد على طرف المدخل وقت الأمر', en: 'Measure the terminal voltage at the run input when commanded' }, expect: { ar: 'حوالي 24V. صفر = أمر مش واصل', en: 'About 24V. Zero means the command never arrives' } },
      { do: { ar: 'تتبّع سلسلة الأمان من الكابينة للدرايف', en: 'Trace the safety chain from the cabin to the drive' }, expect: { ar: 'كل نقطة مقفولة لحد الدرايف', en: 'Every contact closed all the way to the drive' } },
      { do: { ar: 'راجع مرجع السرعة (r0020/r0750)', en: 'Check the speed reference (r0020 / r0750)' }, expect: { ar: 'قيمة أكبر من صفر عند الأمر', en: 'A value above zero when commanded' } }
    ],
    fix: {
      ar: 'أصلح سلك الأمر أو نقطة الأمان، وحرّر إشارة الإيقاف، وأعطِ مرجع سرعة. لو الأمر واصل والدرايف مش بيستجيب، راجع بارامترات مصدر الأمر.',
      en: 'Repair the command wire or safety contact, release the stop signal, and give a speed reference. If the command is present and nothing happens, check the command source parameters.'
    },
    prevention: {
      ar: 'اختبر سلسلة الأمان كل صيانة، وسجّل مصدر الأمر لكل حركة.',
      en: 'Test the safety chain each service and record the command source for each movement.'
    }
  },
  {
    id: 'enc-no-signal',
    equipment: 'encoder',
    name: { ar: 'الإنكودر مش بيرجع إشارة والدرايف بيقف', en: 'No encoder feedback, drive stops' },
    symptom: {
      ar: 'الدرايف بيدي عطل تغذية راجعة بعد ثانية من الحركة، أو بيدور بسرعة ثابتة منخفضة ومش بيستجيب.',
      en: 'The drive faults on feedback a second after starting, or runs at a fixed low speed and ignores the reference.'
    },
    safety: {
      ar: 'لو الحركة بقت غير متحكم فيها، أوقف من الـ E-stop قبل أي فحص.',
      en: 'If motion becomes uncontrolled, stop with the E-stop before any check.'
    },
    causes: [
      { ar: 'تغذية الإنكودر ناقصة أو مقطوعة', en: 'Missing encoder supply' },
      { ar: 'كابل مقطوع أو موصل مفكوك', en: 'Broken cable or a loose connector' },
      { ar: 'نوع الخرج غلط (TTL على مدخل HTL أو العكس)', en: 'Wrong output type (TTL into an HTL input or the reverse)' },
      { ar: 'الإنكودر نفسه تالف', en: 'The encoder itself has failed' }
    ],
    steps: [
      { do: { ar: 'قِس التغذية على طرفي +V و 0V عند الإنكودر', en: 'Measure the supply at the encoder +V and 0V' }, expect: { ar: '5V أو 24V حسب النوع ±5%', en: '5V or 24V depending on type, ±5%' } },
      { do: { ar: 'قِس A و B بالأوسيلوسكوب مع لف العمود باليد', en: 'Scope A and B while turning the shaft by hand' }, expect: { ar: 'موجة مربعة موجودة. مفيش موجة = كابل أو إنكودر', en: 'A square wave present. No wave means cable or encoder' } },
      { do: { ar: 'افحص الموصل والكابل عند الأماكن اللي بتتحرك', en: 'Inspect the connector and cable at the moving points' }, expect: { ar: 'مفيش قطع أو سحق في الكابل', en: 'No break or crush in the cable' } },
      { do: { ar: 'راجع نوع الإنكودر في بارامتر الدرايف', en: 'Check the encoder type parameter in the drive' }, expect: { ar: 'مطابق للنوع المركب', en: 'Matches the fitted device' } }
    ],
    fix: {
      ar: 'أصلح التغذية أو الكابل، أو استبدل الإنكودر. راجع بارامترات الإنكودر (PPR ونوع الإشارة) بعد الاستبدال.',
      en: 'Restore the supply or cable, or replace the encoder. Re-check the encoder parameters (PPR and signal type) after the swap.'
    },
    prevention: {
      ar: 'كابل إنكودر محمي ومتحرك مناسب، وربط موصل محكم، وتسجيل PPR على اللوحة.',
      en: 'Use a shielded trailing cable, secure the connector, and write the PPR on the panel.'
    }
  },
  {
    id: 'enc-jumpy',
    equipment: 'encoder',
    name: { ar: 'سرعة الموتور بتتنطط والموقع بيزحف', en: 'Speed jumps and position drifts' },
    symptom: {
      ar: 'سرعة غير مستقرة (بتزيد وتقل)، اهتزاز في الرفع، والموقع بيزحف مع كل دورة. ساعات الحركة بتقف في مكان غلط.',
      en: 'Unstable speed, hoist vibration, and position drifting every cycle. Sometimes a movement stops in the wrong place.'
    },
    safety: {
      ar: 'اهتزاز الحمل خطر — اختبر بحمل خفيف أو بدون حمل.',
      en: 'A swinging load is dangerous — test light or empty.'
    },
    causes: [
      { ar: 'كبلينج الإنكودر مرتخي أو بيلف على الفاضي', en: 'Loose or slipping encoder coupling' },
      { ar: 'تشويش من كابل الموتور (كابل الإنكودر جنبه)', en: 'Interference from the motor cable (encoder cable routed beside it)' },
      { ar: 'شيلد مش متوصل أو متوصل من الجهتين', en: 'Shield unbonded, or bonded at both ends' },
      { ar: 'PPR أو نسبة النقل غلط', en: 'Wrong PPR or ratio' },
      { ar: 'عجلة القياس بتزحف على السكة', en: 'Measuring wheel slipping on the rail' }
    ],
    steps: [
      { do: { ar: 'افحص كبلينج العمود وحاول تلفه باليد', en: 'Inspect the shaft coupling and try to turn it by hand' }, expect: { ar: 'مش بيلف على الفاضي', en: 'It must not slip' } },
      { do: { ar: 'راجع مسار كابل الإنكودر بالنسبة لكابل الموتور', en: 'Check the encoder cable route against the motor cable' }, expect: { ar: 'منفصل بمسافة، ولو لازم يتقاطعوا يكونوا متعامدين', en: 'Separated, and crossing at right angles if they must cross' } },
      { do: { ar: 'راجع PPR ونسبة الجير وحساب المسافة لكل نبضة', en: 'Check PPR, gear ratio and the distance-per-pulse figure' }, expect: { ar: 'مطابقة للبيانات الميكانيكية', en: 'Matching the mechanical data' } },
      { do: { ar: 'قِس استمرارية الشيلد', en: 'Check shield continuity' }, expect: { ar: 'متوصل من جهة الدرايف فقط', en: 'Bonded at the drive end only' } }
    ],
    fix: {
      ar: 'اربط أو استبدل الكبلينج، افصل مسار الكابل، صحّح الشيلد والبارامترات، وأصلح عجلة القياس.',
      en: 'Tighten or replace the coupling, separate the cable route, correct the shield and parameters, and fix the measuring wheel.'
    },
    prevention: {
      ar: 'كابل إنكودر منفصل ومحمي، وكبلينج ميكانيكي محكم، وفحص دوري للعجلة.',
      en: 'Keep the encoder cable separate and shielded, use a rigid coupling, and inspect the wheel regularly.'
    }
  }
];
