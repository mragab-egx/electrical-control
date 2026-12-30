/**
 * Equipment Anatomy, Internal Components & Step-by-Step Operation Guide (v8.0.0)
 * Provides labeled SVG cutaway diagrams, internal component breakdowns,
 * how-it-works sequences, and wiring steps for all 12 equipment pages.
 */

export const EQUIPMENT_ANATOMY = {
  generator: {
    svg: `<svg viewBox="0 0 560 220" class="anat-svg" aria-label="تشريح المولد الكهربي">
      <defs>
        <linearGradient id="gEng" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
        <linearGradient id="gAlt" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f766e"/><stop offset="100%" stop-color="#115e59"/></linearGradient>
      </defs>
      <rect x="6" y="6" width="548" height="208" rx="12" fill="#0b1220" stroke="#1e293b" stroke-width="1.5"/>
      <!-- Base Frame -->
      <rect x="26" y="172" width="508" height="16" rx="4" fill="#475569"/>
      <!-- Diesel Engine -->
      <rect x="34" y="62" width="142" height="110" rx="8" fill="url(#gEng)" stroke="#64748b" stroke-width="2"/>
      <rect x="52" y="42" width="104" height="20" rx="4" fill="#475569"/>
      <rect x="44" y="76" width="24" height="44" rx="3" fill="#0f172a" stroke="#f59e0b" stroke-width="1.5"/>
      <rect x="78" y="76" width="24" height="44" rx="3" fill="#0f172a" stroke="#f59e0b" stroke-width="1.5"/>
      <rect x="112" y="76" width="24" height="44" rx="3" fill="#0f172a" stroke="#f59e0b" stroke-width="1.5"/>
      <text x="105" y="142" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">محرك الديزل</text>
      <text x="105" y="157" text-anchor="middle" fill="#94a3b8" font-size="9.5" font-family="JetBrains Mono,monospace">Diesel Engine · 1500 RPM</text>
      <!-- Shaft + Flywheel -->
      <rect x="176" y="108" width="38" height="18" fill="#cbd5e1"/>
      <rect x="184" y="78" width="14" height="78" rx="4" fill="#94a3b8" stroke="#e2e8f0" stroke-width="1.5"/>
      <text x="195" y="68" text-anchor="middle" fill="#fbbf24" font-size="9.5" font-weight="700">MPU</text>
      <line x1="195" y1="71" x2="195" y2="79" stroke="#fbbf24" stroke-width="1.8"/>
      <!-- Alternator Cutaway -->
      <rect x="214" y="56" width="176" height="116" rx="10" fill="url(#gAlt)" stroke="#2dd4bf" stroke-width="2"/>
      <!-- Stator windings -->
      <rect x="228" y="66" width="110" height="16" rx="3" fill="#b45309" stroke="#fbbf24" stroke-width="1.2"/>
      <rect x="228" y="146" width="110" height="16" rx="3" fill="#b45309" stroke="#fbbf24" stroke-width="1.2"/>
      <text x="283" y="78" text-anchor="middle" fill="#fef3c7" font-size="9" font-weight="700">Stator (ملفات الثابت U/V/W)</text>
      <!-- Spinning Rotor -->
      <g class="anat-spin-target" style="transform-origin: 283px 114px;">
        <circle cx="283" cy="114" r="24" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/>
        <line x1="283" y1="93" x2="283" y2="135" stroke="#38bdf8" stroke-width="3"/>
        <line x1="262" y1="114" x2="304" y2="114" stroke="#f59e0b" stroke-width="3"/>
        <circle cx="283" cy="114" r="6" fill="#fbbf24"/>
      </g>
      <text x="283" y="158" text-anchor="middle" fill="#fef3c7" font-size="8.5">Rotor (العضو الدوار المغناطيسي)</text>
      <!-- Exciter -->
      <rect x="346" y="88" width="34" height="52" rx="5" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/>
      <text x="363" y="112" text-anchor="middle" fill="#7dd3fc" font-size="8.5" font-weight="700">Exciter</text>
      <text x="363" y="125" text-anchor="middle" fill="#94a3b8" font-size="7.5">تغذية</text>
      <!-- AVR Box -->
      <rect x="276" y="14" width="114" height="32" rx="6" fill="#1e3a8a" stroke="#60a5fa" stroke-width="1.8"/>
      <text x="333" y="29" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="700">AVR (منظم الجهد)</text>
      <text x="333" y="41" text-anchor="middle" fill="#bfdbfe" font-size="8.5" font-family="JetBrains Mono,monospace">380V ±1% Auto</text>
      <path d="M363 88 V46" stroke="#60a5fa" stroke-width="1.8" stroke-dasharray="3 2"/>
      <!-- MCCB & Output -->
      <rect x="414" y="66" width="112" height="106" rx="8" fill="#111827" stroke="#f59e0b" stroke-width="2"/>
      <text x="470" y="86" text-anchor="middle" fill="#fbbf24" font-size="10.5" font-weight="700">لوحة التحكم + MCCB</text>
      <rect x="432" y="96" width="76" height="24" rx="4" fill="#052e16" stroke="#10b981"/>
      <text x="470" y="112" text-anchor="middle" fill="#34d399" font-size="10.5" font-weight="700" font-family="JetBrains Mono,monospace">380V · 50Hz</text>
      <line x1="390" y1="108" x2="414" y2="108" stroke="#ef4444" stroke-width="2.5"/>
      <line x1="390" y1="118" x2="414" y2="118" stroke="#eab308" stroke-width="2.5"/>
      <line x1="390" y1="128" x2="414" y2="128" stroke="#3b82f6" stroke-width="2.5"/>
      <text x="470" y="142" text-anchor="middle" fill="#f87171" font-size="9.5" font-family="JetBrains Mono,monospace">L1 · L2 · L3 · N · PE</text>
      <text x="470" y="159" text-anchor="middle" fill="#94a3b8" font-size="8.5">إلى ATS أو الحمل</text>
    </svg>`,
    parts: [
      { name: { ar: 'محرك الديزل (Diesel Engine)', en: 'Diesel Engine' }, desc: { ar: 'مصدر الحركة الميكانيكية؛ يدور بسرعة ثابتة 1500 RPM (لتوليد 50Hz بـ 4 أقطاب) أو 1800 RPM (60Hz).', en: 'Prime mover spinning at a steady 1500 RPM (50 Hz, 4-pole) or 1800 RPM (60 Hz).' } },
      { name: { ar: 'العضو الدوار (Rotor) والإكسايتر (Exciter)', en: 'Rotor & Brushless Exciter' }, desc: { ar: 'ملف مغناطيسي يدور داخل الثابت ويستقبل تيار DC من الـ AVR عبر دايودات دوّارة لخلق مجال مغناطيسي دوّار.', en: 'Rotating field winding fed with DC from the AVR through rotating diodes to create the magnetic field.' } },
      { name: { ar: 'العضو الثابت (Stator Windings)', en: 'Main Stator Windings' }, desc: { ar: 'ثلاث ملفات ثابتة (U/V/W) بزاوية 120° يتولد فيها جهد 3 فاز 380V/400V عند قطعها بالمجال المغناطيسي الدوّار.', en: 'Three stationary 120° windings where 3-phase 380/400 V is induced by the spinning rotor field.' } },
      { name: { ar: 'منظم الجهد الأوتوماتيكي (AVR)', en: 'Automatic Voltage Regulator (AVR)' }, desc: { ar: 'يراقب جهد الخرج باستمرار ويزوّد أو يقلل تيار الإثارة (F+/F-) ليثبت الجهد على 380V مهما تغيّر الحمل.', en: 'Continuously senses output voltage and adjusts excitation current (F+/F-) to keep 380 V steady under load.' } },
      { name: { ar: 'حساس السرعة (MPU) ومنظم الوقود (Governor)', en: 'Speed Sensor (MPU) & Governor' }, desc: { ar: 'يقرأ سرعة الحدافة (Flywheel) ليحافظ على التردد 50.0 Hz بالظبط ويمنع سقوط التردد عند دخول الأحمال.', en: 'Reads flywheel teeth to regulate fuel and hold frequency locked at 50.0 Hz.' } },
      { name: { ar: 'القاطع الرئيسي (MCCB) ولوحة ATS', en: 'Main Breaker (MCCB) & ATS' }, desc: { ar: 'حماية المولد من القصر والحمل الزائد، والتبديل الآمن بين الشبكة والمولد بدون تصادم فازات.', en: 'Protects the alternator against shorts/overloads and safely transfers load via ATS.' } }
    ],
    howSteps: [
      { ar: 'عند أمر START (يدوي أو من ATS)، يدور المارش ببطارية 24V ويشتغل محرك الديزل ويستقر على 1500 RPM.', en: 'On START command, the 24 V starter cranks the diesel engine until it stabilizes at 1500 RPM.' },
      { ar: 'المغناطيسية المتبقية في الإكسايتر تولّد جهدًا صغيرًا يغذّي الـ AVR فيرفع تيار الإثارة للروتر تدريجيًا (Build-up).', en: 'Residual magnetism builds initial voltage, waking the AVR to energize the rotor field.' },
      { ar: 'بمجرد وصول الجهد لـ 380V والتردد لـ 50Hz، تعطي وحدة التحكم إشارة «جاهز» ويُغلق قاطع المولد لتغذية الأحمال.', en: 'Once 380 V / 50 Hz is stable, the controller closes the breaker/ATS to feed the load.' },
      { ar: 'عند زيادة الحمل يضبط الـ Governor الوقود (لحفظ التردد) ويضبط الـ AVR الإثارة (لحفظ الجهد).', en: 'As load changes, the governor holds Hz via fuel while the AVR holds Volts via field current.' }
    ],
    wiringNote: { ar: 'وصّل L1/L2/L3 و N من قاطع المولد إلى دخل المولد في الـ ATS، ولا تنسَ تأريض نقطة النيوترال وجسم المولد (PE)، ولا تدمج المولد مع الشبكة أبدًا بدون تزامن (Synchroscope) أو إنترلك ATS!', en: 'Wire L1/L2/L3 + N from the generator MCCB into the ATS Generator input, bond PE earth, and never parallel with mains without a synchroscope or ATS interlock.' },
    demoSpin: true
  },

  motor: {
    svg: `<svg viewBox="0 0 560 220" class="anat-svg" aria-label="تشريح الموتور الثلاثي الأوجه">
      <rect x="6" y="6" width="548" height="208" rx="12" fill="#0b1220" stroke="#1e293b" stroke-width="1.5"/>
      <!-- Cooling Fan Left -->
      <rect x="34" y="62" width="44" height="106" rx="10" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
      <g class="anat-spin-target" style="transform-origin: 56px 115px;">
        <line x1="56" y1="80" x2="56" y2="150" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>
        <line x1="40" y1="115" x2="72" y2="115" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>
      </g>
      <text x="56" y="185" text-anchor="middle" fill="#94a3b8" font-size="9">مروحة تبريد</text>
      <!-- Motor Body + Cooling Fins -->
      <rect x="78" y="48" width="212" height="134" rx="10" fill="#1e293b" stroke="#94a3b8" stroke-width="2.2"/>
      <!-- Stator Copper Windings Top & Bottom -->
      <rect x="104" y="58" width="160" height="24" rx="4" fill="#9a3412" stroke="#f59e0b" stroke-width="1.5"/>
      <rect x="104" y="148" width="160" height="24" rx="4" fill="#9a3412" stroke="#f59e0b" stroke-width="1.5"/>
      <text x="184" y="74" text-anchor="middle" fill="#fef3c7" font-size="9.5" font-weight="700">ملفات العضو الثابت (Stator U-V-W)</text>
      <!-- Bearings -->
      <rect x="86" y="96" width="14" height="38" rx="3" fill="#cbd5e1"/>
      <rect x="268" y="96" width="14" height="38" rx="3" fill="#cbd5e1"/>
      <!-- Squirrel Cage Rotor -->
      <rect x="112" y="90" width="144" height="50" rx="6" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
      <line x1="126" y1="90" x2="136" y2="140" stroke="#94a3b8" stroke-width="2"/>
      <line x1="150" y1="90" x2="160" y2="140" stroke="#94a3b8" stroke-width="2"/>
      <line x1="174" y1="90" x2="184" y2="140" stroke="#94a3b8" stroke-width="2"/>
      <line x1="198" y1="90" x2="208" y2="140" stroke="#94a3b8" stroke-width="2"/>
      <line x1="222" y1="90" x2="232" y2="140" stroke="#94a3b8" stroke-width="2"/>
      <text x="184" y="120" text-anchor="middle" fill="#7dd3fc" font-size="9.5" font-weight="700">Rotor (قفص سنجابي)</text>
      <!-- Output Shaft -->
      <rect x="290" y="106" width="54" height="18" rx="3" fill="#cbd5e1" stroke="#f8fafc" stroke-width="1.2"/>
      <text x="317" y="140" text-anchor="middle" fill="#e2e8f0" font-size="9">عمود الدوران</text>
      <text x="317" y="152" text-anchor="middle" fill="#34d399" font-size="8.5" font-family="JetBrains Mono,monospace">1480 RPM</text>
      <!-- Terminal Box (Star / Delta) -->
      <rect x="364" y="34" width="174" height="156" rx="10" fill="#111827" stroke="#f59e0b" stroke-width="2"/>
      <text x="451" y="54" text-anchor="middle" fill="#fbbf24" font-size="10.5" font-weight="700">علبة الأطراف (6 أطراف)</text>
      <!-- 6 Terminals -->
      <circle cx="398" cy="84" r="9" fill="#dc2626"/><text x="398" y="87" text-anchor="middle" fill="#fff" font-size="8" font-weight="700">U1</text>
      <circle cx="451" cy="84" r="9" fill="#eab308"/><text x="451" y="87" text-anchor="middle" fill="#0f172a" font-size="8" font-weight="700">V1</text>
      <circle cx="504" cy="84" r="9" fill="#2563eb"/><text x="504" y="87" text-anchor="middle" fill="#fff" font-size="8" font-weight="700">W1</text>
      <circle cx="398" cy="134" r="9" fill="#334155" stroke="#94a3b8"/><text x="398" y="137" text-anchor="middle" fill="#fff" font-size="8" font-weight="700">W2</text>
      <circle cx="451" cy="134" r="9" fill="#334155" stroke="#94a3b8"/><text x="451" y="137" text-anchor="middle" fill="#fff" font-size="8" font-weight="700">U2</text>
      <circle cx="504" cy="134" r="9" fill="#334155" stroke="#94a3b8"/><text x="504" y="137" text-anchor="middle" fill="#fff" font-size="8" font-weight="700">V2</text>
      <!-- Star vs Delta caption -->
      <line x1="398" y1="134" x2="504" y2="134" stroke="#34d399" stroke-width="2.5" stroke-dasharray="4 2"/>
      <text x="451" y="162" text-anchor="middle" fill="#34d399" font-size="9">★ نجمة: اقصر W2-U2-V2</text>
      <text x="451" y="177" text-anchor="middle" fill="#38bdf8" font-size="9">△ دلتا: اربط U1-W2 · V1-U2 · W1-V2</text>
    </svg>`,
    parts: [
      { name: { ar: 'العضو الثابت (Stator)', en: 'Stator Windings' }, desc: { ar: '3 ملفات نحاسية (U1-U2 · V1-V2 · W1-W2) تولّد مجالًا مغناطيسيًا دوّارًا بمجرد توصيل 3 فاز 380V.', en: 'Three copper windings (U1-U2, V1-V2, W1-W2) that generate a rotating magnetic field from 3-phase power.' } },
      { name: { ar: 'العضو الدوار (Squirrel-Cage Rotor)', en: 'Squirrel-Cage Rotor' }, desc: { ar: 'قضبان ألومنيوم مقصورة من الجانبين يدور فيها تيار حثي يجعل العمود يلف خلف المجال المغناطيسي.', en: 'Shorted aluminium rotor bars carrying induced currents that produce shaft torque.' } },
      { name: { ar: 'رولمان البلي (Bearings) والعمود', en: 'Bearings & Shaft' }, desc: { ar: 'يدعم دوران العمود بأقل احتكاك؛ تلفه يسبب صوتًا عاليًا وسخونة وارتفاع تيار الأوفرلود.', en: 'Supports smooth rotation; worn bearings cause noise, heat and overload trips.' } },
      { name: { ar: 'مروحة التبريد وزعانف الجسم', en: 'Cooling Fan & Finned Frame' }, desc: { ar: 'تطرد الحرارة الناتجة عن الملفات. عند التشغيل بـ VFD على تردد أقل من 20Hz تقل كفاءة التبريد.', en: 'Removes heat from the frame; below ~20 Hz on a VFD, self-cooling drops.' } },
      { name: { ar: 'علبة الأطراف ولوحة البيانات (Nameplate)', en: 'Terminal Box & Nameplate' }, desc: { ar: 'تحتوي 6 أطراف لتوصيل Star (★) أو Delta (△)، واللوحة تحدد القدرة kW والجهد والتيار FLA وسرعة RPM.', en: 'Holds the 6 terminals for Star/Delta wiring, and the plate lists kW, Voltage, FLA and RPM.' } }
    ],
    howSteps: [
      { ar: 'دخول الـ 3 فاز بفرق طور 120° يولّد مجالًا مغناطيسيًا دوّارًا بسرعة التزامن (1500 RPM لموتور 4 أقطاب عند 50Hz).', en: 'Three-phase currents 120° apart create a rotating field at synchronous speed (1500 RPM for 4 poles at 50 Hz).' },
      { ar: 'يقطع المجال قضبان الروتر فيستحث تيارًا وعزم دوران يجذب العمود ليدور بسرعة ≈ 1450–1480 RPM (بفارق الانزلاق Slip).', en: 'The field cuts rotor bars, inducing torque that spins the shaft at ~1450–1480 RPM.' },
      { ar: 'لعكس اتجاه الدوران (CW ↔ CCW): بدّل أي فازتين فقط (مثل L1 مع L2) سواء يدويًا أو بكونتاكتوري عكس حركة.', en: 'To reverse direction (CW ↔ CCW), swap any two phases (e.g. L1 and L2).' },
      { ar: 'في بدء ستار-دلتا: يبدأ نجمة (تيار وثلث عزم أقل) ثم يتحول لدلتا بعد التايمر ليأخذ العزم والسرعة الكاملة.', en: 'In Star-Delta, it starts in Star (1/3 inrush current) then switches to Delta for full torque.' }
    ],
    wiringNote: { ar: 'للقدرات الصغيرة (≤ 4 kW) يُوصل مباشرة DOL عبر قاطع + كونتاكتور + أوفرلود. للقدرات الأكبر يُستخدم Star-Delta أو Soft Starter أو VFD.', en: 'Small motors (≤ 4 kW) run DOL via MCB + Contactor + Overload; larger motors use Star-Delta, Soft Starter, or VFD.' },
    demoSpin: true
  },

  vfd: {
    svg: `<svg viewBox="0 0 560 205" class="anat-svg" aria-label="تشريح الإنفرتر VFD">
      <rect x="6" y="6" width="548" height="193" rx="12" fill="#0b1220" stroke="#1e293b" stroke-width="1.5"/>
      <!-- Stage 1: Rectifier -->
      <rect x="24" y="42" width="110" height="106" rx="8" fill="#172554" stroke="#3b82f6" stroke-width="2"/>
      <text x="79" y="64" text-anchor="middle" fill="#93c5fd" font-size="10.5" font-weight="700">1. موحّد Rectifier</text>
      <text x="79" y="84" text-anchor="middle" fill="#e2e8f0" font-size="9.5" font-family="JetBrains Mono,monospace">3Ø 380V AC</text>
      <text x="79" y="104" text-anchor="middle" fill="#fbbf24" font-size="15">⟶ ▷| ⟶</text>
      <text x="79" y="128" text-anchor="middle" fill="#94a3b8" font-size="8.5">6 دايودات تحويل AC→DC</text>
      <!-- Arrow 1 -->
      <line x1="134" y1="95" x2="160" y2="95" stroke="#f59e0b" stroke-width="2.5"/>
      <!-- Stage 2: DC Bus -->
      <rect x="160" y="42" width="114" height="106" rx="8" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>
      <text x="217" y="64" text-anchor="middle" fill="#fbbf24" font-size="10.5" font-weight="700">2. دائرة DC Bus</text>
      <text x="217" y="86" text-anchor="middle" fill="#fef3c7" font-size="10.5" font-weight="700" font-family="JetBrains Mono,monospace">≈ 540V DC</text>
      <text x="217" y="108" text-anchor="middle" fill="#cbd5e1" font-size="9">مكثفات تنعيم + Choke</text>
      <text x="217" y="128" text-anchor="middle" fill="#f87171" font-size="8.5">⚠ تظل مشحونة 5 دقائق!</text>
      <!-- Arrow 2 -->
      <line x1="274" y1="95" x2="300" y2="95" stroke="#10b981" stroke-width="2.5"/>
      <!-- Stage 3: IGBT Inverter -->
      <rect x="300" y="42" width="124" height="106" rx="8" fill="#052e16" stroke="#10b981" stroke-width="2"/>
      <text x="362" y="64" text-anchor="middle" fill="#6ee7b7" font-size="10.5" font-weight="700">3. إنفرتر IGBT</text>
      <path d="M320 96 h10 v-12 h12 v24 h10 v-24 h14 v12 h12 v-12 h12 v12 h14" fill="none" stroke="#34d399" stroke-width="2"/>
      <text x="362" y="124" text-anchor="middle" fill="#d1fae5" font-size="9">تقطيع PWM بتردد متغير</text>
      <text x="362" y="139" text-anchor="middle" fill="#34d399" font-size="9" font-family="JetBrains Mono,monospace">U · V · W (5–50Hz)</text>
      <!-- Arrow 3 -->
      <line x1="424" y1="95" x2="452" y2="95" stroke="#38bdf8" stroke-width="2.5"/>
      <!-- Motor -->
      <circle cx="496" cy="95" r="38" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5"/>
      <text x="496" y="92" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">M 3~</text>
      <text x="496" y="109" text-anchor="middle" fill="#7dd3fc" font-size="9">سرعة متغيرة</text>
      <!-- Bottom Control Bus -->
      <rect x="24" y="160" width="512" height="28" rx="6" fill="#0f172a" stroke="#334155"/>
      <text x="280" y="178" text-anchor="middle" fill="#cbd5e1" font-size="9.5">لوحة التحكم CPU: أوامر RUN/FWD/REV · مدخل سرعة 0–10V / 4–20mA · حماية Overcurrent / Overvoltage</text>
    </svg>`,
    parts: [
      { name: { ar: 'قنطرة التوحيد (Rectifier Bridge)', en: 'Rectifier Bridge' }, desc: { ar: 'تحوّل دخل الكهرباء المتردد 380V AC (L1/L2/L3) إلى جهد مستمر DC.', en: 'Converts incoming 3-phase 380 V AC into DC.' } },
      { name: { ar: 'مكثفات الـ DC Bus', en: 'DC Bus Capacitors' }, desc: { ar: 'تنعّم الجهد عند ≈ 540V DC وتخزّن طاقة (انتظر 5 دقائق بعد الفصل قبل الفك!).', en: 'Smooths the bus to ~540 V DC (wait 5 min after isolation before touching!).' } },
      { name: { ar: 'ترانزستورات القدرة (IGBT Inverter)', en: 'IGBT Inverter Stage' }, desc: { ar: 'تقطّع الـ DC بتقنية PWM لتوليد 3 فاز متغيرة التردد (Hz) والجهد (V/f) لتغيير سرعة الموتور بنعومة.', en: 'Switches the DC bus via PWM to synthesize variable-frequency 3-phase U/V/W power.' } },
      { name: { ar: 'مقاومة الفرملة (Braking Resistor)', en: 'Braking Resistor' }, desc: { ar: 'تستقبل الطاقة الراجعة أثناء توقف الأحمال الثقيلة (مثل الأوناش) لمنع عطل Overvoltage F0002.', en: 'Dissipates regenerative energy on fast deceleration to prevent F0002 overvoltage.' } }
    ],
    howSteps: [
      { ar: 'وصل L1/L2/L3 إلى دخل الـ VFD عبر قاطع مناسب (ممنوع وضع كونتاكتور يفصل بين خرج VFD والموتور وهو شغال!).', en: 'Feed L1/L2/L3 through a breaker to the VFD input (never switch a contactor between VFD output and motor under load).' },
      { ar: 'وصل خرج الـ VFD (U/V/W) مباشرة إلى أطراف الموتور (U1/V1/W1) مع تأريض الشيلد.', en: 'Wire VFD output U/V/W directly to motor U1/V1/W1 with shielded earth.' },
      { ar: 'أدخل بيانات لوحة الموتور (الجهد، التيار، التردد، RPM) وزمن التسارع/التباطؤ.', en: 'Enter motor nameplate data (V, A, Hz, RPM) and accel/decel ramp times.' },
      { ar: 'عند أمر RUN يبدأ الـ VFD برفع التردد والجهد تدريجيًا (نسبة V/f ثابتة) فيدور الموتور بنعومة بدون تيار بدء عالٍ.', en: 'On RUN, the drive ramps Hz and Voltage proportionally (constant V/f) for smooth zero-surge starting.' }
    ],
    wiringNote: { ar: 'أخطر خطأ يدمّر الـ VFD فورًا: توصيل الكهرباء (L1/L2/L3) على أطراف الخرج (U/V/W) بدل الدخل!', en: 'Most fatal mistake: wiring incoming L1/L2/L3 mains into output U/V/W destroys the IGBT stage instantly!' }
  },

  contactor: {
    svg: `<svg viewBox="0 0 560 190" class="anat-svg" aria-label="تشريح الكونتاكتور">
      <rect x="6" y="6" width="548" height="178" rx="12" fill="#0b1220" stroke="#1e293b" stroke-width="1.5"/>
      <rect x="30" y="34" width="146" height="122" rx="8" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>
      <text x="103" y="56" text-anchor="middle" fill="#fbbf24" font-size="10.5" font-weight="700">ملف التشغيل (Coil)</text>
      <rect x="60" y="68" width="86" height="54" rx="5" fill="#78350f" stroke="#fbbf24" stroke-width="1.5"/>
      <text x="103" y="98" text-anchor="middle" fill="#fef3c7" font-size="10" font-family="JetBrains Mono,monospace">A1 · A2 (220V)</text>
      <text x="103" y="142" text-anchor="middle" fill="#94a3b8" font-size="8.5">قلب ثابت + حلقة ظل</text>
      <!-- Mechanical linkage -->
      <line x1="176" y1="95" x2="246" y2="95" stroke="#38bdf8" stroke-width="3" stroke-dasharray="5 3"/>
      <text x="211" y="84" text-anchor="middle" fill="#7dd3fc" font-size="8.5">جذب مغناطيسي</text>
      <!-- Power Contacts -->
      <rect x="246" y="34" width="150" height="122" rx="8" fill="#111827" stroke="#10b981" stroke-width="2"/>
      <text x="321" y="56" text-anchor="middle" fill="#34d399" font-size="10.5" font-weight="700">نقاط القوى (3P)</text>
      <text x="321" y="80" text-anchor="middle" fill="#e2e8f0" font-size="9.5" font-family="JetBrains Mono,monospace">L1→T1 · L2→T2 · L3→T3</text>
      <text x="321" y="106" text-anchor="middle" fill="#cbd5e1" font-size="9">نقاط فضية + مخمد شرارة</text>
      <text x="321" y="138" text-anchor="middle" fill="#94a3b8" font-size="8.5">تتحمل تيار الموتور العالي</text>
      <!-- Aux Contacts -->
      <rect x="414" y="34" width="120" height="122" rx="8" fill="#172554" stroke="#60a5fa" stroke-width="2"/>
      <text x="474" y="56" text-anchor="middle" fill="#93c5fd" font-size="10.5" font-weight="700">نقاط مساعدة</text>
      <text x="474" y="86" text-anchor="middle" fill="#34d399" font-size="9.5" font-family="JetBrains Mono,monospace">13/14 NO (لاتش)</text>
      <text x="474" y="114" text-anchor="middle" fill="#f87171" font-size="9.5" font-family="JetBrains Mono,monospace">21/22 NC (إنترلك)</text>
      <text x="474" y="140" text-anchor="middle" fill="#94a3b8" font-size="8.5">لدائرة التحكم والـ PLC</text>
    </svg>`,
    parts: [
      { name: { ar: 'الملف الكهرومغناطيسي (Coil A1/A2)', en: 'Electromagnetic Coil (A1/A2)' }, desc: { ar: 'عند تغذيته بالجهد المقنن يولّد مجالًا مغناطيسيًا يجذب القلب المتحرك.', en: 'Energized by control voltage to pull in the movable armature.' } },
      { name: { ar: 'القلب الحديدي وحلقة الظل (Shading Ring)', en: 'Iron Core & Shading Ring' }, desc: { ar: 'حلقة نحاسية صغيرة تمنع اهتزاز وطنين الكونتاكتور مع تردد الـ AC.', en: 'Copper shading ring prevents AC hum and chattering.' } },
      { name: { ar: 'نقاط القوى ومخمد الشرارة (Arc Chutes)', en: 'Power Contacts & Arc Chutes' }, desc: { ar: 'ثلاث نقاط قوى (L1-T1 / L2-T2 / L3-T3) تطفئ الشرارة عند الفصل تحت الحمل.', en: 'Three heavy poles with arc chutes to extinguish switching arcs.' } },
      { name: { ar: 'النقاط المساعدة (NO 13/14 · NC 21/22)', en: 'Auxiliary Contacts' }, desc: { ar: 'نقطة 13/14 لتثبيت التشغيل (Self-Hold) ونقطة 21/22 للإنترلك.', en: '13/14 for self-hold latching and 21/22 for electrical interlocking.' } }
    ],
    howSteps: [
      { ar: 'عند الضغط على START يصل الجهد لـ A1/A2 فيجذب القلب وتُغلق نقاط القوى والمساعدة NO معًا.', en: 'Pressing START energizes A1/A2, pulling in the armature and closing power + NO contacts.' },
      { ar: 'نقطة 13/14 تحافظ على تغذية الملف بعد رفع يدك عن زر START (Self-Hold).', en: 'Auxiliary 13/14 latches the coil after releasing START.' },
      { ar: 'عند الضغط على STOP أو فصل الأوفرلود ينقطع تيار الملف فيرجع السوستة وتفتح كل النقاط فورًا.', en: 'Pressing STOP or an overload trip drops the coil and the spring opens all contacts.' }
    ],
    wiringNote: { ar: 'تأكد دائمًا من تطابق جهد الملف (220V AC أو 24V DC) مع دائرة التحكم؛ توصيل 380V على ملف 220V يحرقه فورًا.', en: 'Always match coil voltage to the control rail; feeding 380 V to a 220 V coil burns it.' }
  },

  overload: {
    svg: `<svg viewBox="0 0 560 180" class="anat-svg" aria-label="تشريح الأوفرلود الحراري">
      <rect x="6" y="6" width="548" height="168" rx="12" fill="#0b1220" stroke="#1e293b" stroke-width="1.5"/>
      <rect x="28" y="30" width="180" height="120" rx="8" fill="#1e293b" stroke="#ef4444" stroke-width="2"/>
      <text x="118" y="54" text-anchor="middle" fill="#fca5a5" font-size="10.5" font-weight="700">شرائح ثنائية المعدن (3 فاز)</text>
      <path d="M62 72 v46 M118 72 v46 M174 72 v46" stroke="#f59e0b" stroke-width="5" stroke-linecap="round"/>
      <text x="118" y="138" text-anchor="middle" fill="#94a3b8" font-size="8.5">تسخن وتنحني عند زيادة التيار</text>
      <line x1="208" y1="90" x2="266" y2="90" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="4 3"/>
      <rect x="266" y="30" width="264" height="120" rx="8" fill="#111827" stroke="#10b981" stroke-width="2"/>
      <text x="398" y="54" text-anchor="middle" fill="#34d399" font-size="10.5" font-weight="700">ذراع الفصل + نقاط التحكم</text>
      <text x="398" y="84" text-anchor="middle" fill="#f87171" font-size="10" font-family="JetBrains Mono,monospace">95 / 96 NC → تفصل ملف الكونتاكتور</text>
      <text x="398" y="108" text-anchor="middle" fill="#fbbf24" font-size="10" font-family="JetBrains Mono,monospace">97 / 98 NO → تنوّر لمبة العطل</text>
      <text x="398" y="134" text-anchor="middle" fill="#94a3b8" font-size="8.5">بكرة ضبط الأمبير + زر TEST + زر RESET</text>
    </svg>`,
    parts: [
      { name: { ar: 'شرائح ثنائية المعدن (Bimetallic Strips)', en: 'Bimetallic Heater Strips' }, desc: { ar: 'ثلاث شرائح يمر فيها تيار الموتور؛ عند زيادة التيار تنحني الشريحة بالحرارة.', en: 'Three strips carrying motor current that bend when heated by overload.' } },
      { name: { ar: 'ذراع التفاضل (Phase-Loss Lever)', en: 'Differential Phase-Loss Bar' }, desc: { ar: 'يكشف سقوط أي فازة فيفصل أسرع لحماية الموتور من الاحتراق.', en: 'Detects uneven heating when one phase is lost and trips faster.' } },
      { name: { ar: 'نقاط 95/96 (NC) و 97/98 (NO)', en: '95/96 NC & 97/98 NO Contacts' }, desc: { ar: '95/96 توصل على التوالي في دائرة التحكم لتفصل الكونتاكتور، و97/98 للمبة إنذار.', en: '95/96 breaks the control coil path; 97/98 triggers the trip alarm lamp/PLC.' } }
    ],
    howSteps: [
      { ar: 'اضبط البكرة على تيار لوحة الموتور الكامل (FLA × 1.0).', en: 'Set the dial to the motor nameplate FLA (× 1.0).' },
      { ar: 'عند زيادة الحمل تسخن الشرائح وتدفع ذراع الفصل فتفتح 95/96 وتغلق 97/98.', en: 'Overcurrent bends the strips, opening 95/96 to drop the contactor and closing 97/98.' },
      { ar: 'بعد تبريد الشرائح وفحص سبب الزيادة، اضغط RESET لإعادة التوصيل.', en: 'Once cooled and the cause is cleared, press RESET.' }
    ],
    wiringNote: { ar: 'الأوفرلود لا يحمي من القصر المباشر (Short Circuit)؛ يجب وجود قاطع MCB/MCCB قبله دائمًا.', en: 'An overload does not clear short circuits; always install an MCB/MCCB upstream.' }
  },

  pushbutton: {
    svg: `<svg viewBox="0 0 560 165" class="anat-svg" aria-label="البوش بوتون">
      <rect x="6" y="6" width="548" height="153" rx="12" fill="#0b1220" stroke="#1e293b" stroke-width="1.5"/>
      <rect x="36" y="32" width="220" height="100" rx="10" fill="#052e16" stroke="#10b981" stroke-width="2"/>
      <text x="146" y="62" text-anchor="middle" fill="#34d399" font-size="12" font-weight="700">زر التشغيل START (NO 3-4)</text>
      <text x="146" y="90" text-anchor="middle" fill="#d1fae5" font-size="10">مفتوح في الراحة — يغلق لحظة الضغط فقط</text>
      <text x="146" y="114" text-anchor="middle" fill="#94a3b8" font-size="9">يُوصّل بالتوازي مع 13/14 (Self-Hold)</text>
      <rect x="304" y="32" width="220" height="100" rx="10" fill="#450a0a" stroke="#ef4444" stroke-width="2"/>
      <text x="414" y="62" text-anchor="middle" fill="#fca5a5" font-size="12" font-weight="700">زر الإيقاف STOP (NC 1-2)</text>
      <text x="414" y="90" text-anchor="middle" fill="#fee2e2" font-size="10">مغلق في الراحة — يفتح عند الضغط (أمان)</text>
      <text x="414" y="114" text-anchor="middle" fill="#94a3b8" font-size="9">لو السلك اتقطع يقف الموتور تلقائيًا (Fail-Safe)</text>
    </svg>`,
    parts: [
      { name: { ar: 'رأس الزر والسوستة (Actuator)', en: 'Actuator & Return Spring' }, desc: { ar: 'أخضر للبدء وأحمر للإيقاف، وزر الطوارئ E-Stop برأس فطر مع قفل ميكانيكي.', en: 'Green for start, red for stop, mushroom latching head for E-Stop.' } },
      { name: { ar: 'بلوك التلامس (Contact Block NO/NC)', en: 'NO / NC Contact Block' }, desc: { ar: 'نقاط 13/14 أو 3/4 مفتوحة للبدء، و11/12 أو 21/22 مغلقة للإيقاف.', en: 'Modular snap-on NO (3/4, 13/14) and NC (1/2, 21/22) blocks.' } }
    ],
    howSteps: [
      { ar: 'الإيقاف STOP والطوارئ E-Stop يُوصلان على التوالي (NC) قبل زر البدء START.', en: 'Wire STOP and E-Stop in series (NC) ahead of START.' },
      { ar: 'عند الضغط على STOP ينقطع مسار السيلف هولد فيفصل الكونتاكتور فورًا.', en: 'Pressing STOP breaks the latch path and drops the contactor immediately.' }
    ],
    wiringNote: { ar: 'ممنوع توصيل زر الإيقاف أو الطوارئ كنقطة NO؛ لأن أي قطع في السلك سيجعل الزر عاجزًا عن إيقاف الماكينة!', en: 'Never wire STOP/E-Stop as NO — a broken wire would make stopping impossible.' }
  },

  relay: {
    svg: `<svg viewBox="0 0 560 165" class="anat-svg" aria-label="الريلاي المساعد">
      <rect x="6" y="6" width="548" height="153" rx="12" fill="#0b1220" stroke="#1e293b" stroke-width="1.5"/>
      <rect x="34" y="34" width="186" height="98" rx="8" fill="#172554" stroke="#38bdf8" stroke-width="2"/>
      <text x="127" y="64" text-anchor="middle" fill="#7dd3fc" font-size="11" font-weight="700">ملف تحكم صغير (24VDC / 220V)</text>
      <text x="127" y="92" text-anchor="middle" fill="#e2e8f0" font-size="10" font-family="JetBrains Mono,monospace">A1 (+) · A2 (−)</text>
      <text x="127" y="114" text-anchor="middle" fill="#94a3b8" font-size="8.5">مع دايود حماية عكسي للـ PLC</text>
      <line x1="220" y1="83" x2="290" y2="83" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="4 3"/>
      <rect x="290" y="34" width="236" height="98" rx="8" fill="#111827" stroke="#10b981" stroke-width="2"/>
      <text x="408" y="62" text-anchor="middle" fill="#34d399" font-size="11" font-weight="700">نقاط تحويل (SPDT / DPDT)</text>
      <text x="408" y="90" text-anchor="middle" fill="#e2e8f0" font-size="10" font-family="JetBrains Mono,monospace">11 (COM) → 12 (NC) / 14 (NO)</text>
      <text x="408" y="114" text-anchor="middle" fill="#94a3b8" font-size="8.5">عزل كهربي كامل بين دائرة PLC و 220V</text>
    </svg>`,
    parts: [
      { name: { ar: 'ملف إثارة منخفض التيار (Coil)', en: 'Low-Power Coil' }, desc: { ar: 'يسحب ملي أمبيرات قليلة فقط لحماية مخارج الـ PLC.', en: 'Draws only milliamps to protect PLC transistor/relay outputs.' } },
      { name: { ar: 'نقاط التلامس التبديلية (11/12/14)', en: 'Changeover Contacts (11/12/14)' }, desc: { ar: 'نقطة مشتركة COM تتبدل بين NC في الراحة و NO عند الجذب.', en: 'Common terminal switching between NC at rest and NO when energized.' } }
    ],
    howSteps: [
      { ar: 'خرج الـ PLC (24V DC) يغذي ملف الريلاي A1/A2.', en: 'A 24 V DC PLC output energizes coil A1/A2.' },
      { ar: 'نقطة 11-14 تغلق لتشغيل ملف كونتاكتور 220V AC بعزل تام بين الجهدين.', en: 'Contact 11-14 closes to drive a 220 V AC contactor coil with galvanic isolation.' }
    ],
    wiringNote: { ar: 'تحقق من قطبية A1 (+)/A2 (−) في الريلاهات المزودة بلمبة LED أو دايود حماية.', en: 'Check A1(+)/A2(−) polarity on DC relays fitted with LED or flyback diodes.' }
  },

  timer: {
    svg: `<svg viewBox="0 0 560 165" class="anat-svg" aria-label="التايمر الزمني">
      <rect x="6" y="6" width="548" height="153" rx="12" fill="#0b1220" stroke="#1e293b" stroke-width="1.5"/>
      <rect x="30" y="32" width="210" height="100" rx="8" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>
      <text x="135" y="58" text-anchor="middle" fill="#fbbf24" font-size="11" font-weight="700">تأخير تشغيل On-Delay (TON)</text>
      <text x="135" y="84" text-anchor="middle" fill="#e2e8f0" font-size="9.5">1. تصل التغذية إلى A1/A2</text>
      <text x="135" y="106" text-anchor="middle" fill="#7dd3fc" font-size="9.5">2. يبدأ العدّ التنازلي (مثلاً 3.5 ث)</text>
      <rect x="278" y="32" width="252" height="100" rx="8" fill="#052e16" stroke="#10b981" stroke-width="2"/>
      <text x="404" y="58" text-anchor="middle" fill="#34d399" font-size="11" font-weight="700">تبديل النقاط بعد الزمن</text>
      <text x="404" y="84" text-anchor="middle" fill="#f87171" font-size="10" font-family="JetBrains Mono,monospace">15/16 (NC) تفتح → تفصل Star KM3</text>
      <text x="404" y="108" text-anchor="middle" fill="#34d399" font-size="10" font-family="JetBrains Mono,monospace">15/18 (NO) تغلق → تشغّل Delta KM2</text>
    </svg>`,
    parts: [
      { name: { ar: 'دائرة التوقيت الإلكترونية + بكرة الضبط', en: 'Timing Circuit & Time Dial' }, desc: { ar: 'تحدد المدى الزمني (ثوانٍ / دقائق) والقيمة المطلوبة.', en: 'Sets the delay range and exact setpoint.' } },
      { name: { ar: 'ريلاي الخرج (15 COM · 16 NC · 18 NO)', en: 'Output Relay (15/16/18)' }, desc: { ar: 'يغيّر وضعه بعد انتهاء الزمن المضبوط.', en: 'Toggles state once the preset delay elapses.' } }
    ],
    howSteps: [
      { ar: 'في ستار-دلتا، يعمل التايمر KT1 مع كونتاكتور KM1 الرئيسي فور الضغط على START.', en: 'In Star-Delta, KT1 starts timing alongside main contactor KM1.' },
      { ar: 'أثناء العدّ، النقطة 15/16 مغلقة فتغذي كونتاكتور النجمة KM3.', en: 'While timing, 15/16 stays closed to keep Star KM3 energized.' },
      { ar: 'بعد انتهاء الزمن تفتح 15/16 وتغلق 15/18 فيفصل Star ويجذب Delta KM2.', en: 'At timeout, 15/16 opens and 15/18 closes, dropping Star and pulling in Delta KM2.' }
    ],
    wiringNote: { ar: 'تأكد من ترك فاصل زمني آمن (50ms) وإنترلك ميكانيكي/كهربي بين Star و Delta.', en: 'Always include electrical + mechanical interlock between Star and Delta.' }
  },

  encoder: {
    svg: `<svg viewBox="0 0 560 165" class="anat-svg" aria-label="الإنكودر">
      <rect x="6" y="6" width="548" height="153" rx="12" fill="#0b1220" stroke="#1e293b" stroke-width="1.5"/>
      <circle cx="110" cy="84" r="46" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="6 4"/>
      <circle cx="110" cy="84" r="14" fill="#fbbf24"/>
      <text x="110" y="146" text-anchor="middle" fill="#cbd5e1" font-size="9">قرص مثقّب يدور مع العمود</text>
      <rect x="200" y="28" width="328" height="110" rx="8" fill="#111827" stroke="#334155" stroke-width="1.8"/>
      <text x="364" y="50" text-anchor="middle" fill="#7dd3fc" font-size="10.5" font-weight="700">نبضات القنوات A / B (فرق طور 90°) + Z</text>
      <path d="M224 78 h24 v-16 h24 v16 h24 v-16 h24 v16 h24 v-16 h24 v16 h24" fill="none" stroke="#38bdf8" stroke-width="2.2"/>
      <path d="M236 108 h24 v-16 h24 v16 h24 v-16 h24 v16 h24 v-16 h24 v16 h24" fill="none" stroke="#34d399" stroke-width="2.2"/>
      <text x="488" y="75" fill="#38bdf8" font-size="9.5" font-family="JetBrains Mono,monospace">Ch A</text>
      <text x="488" y="105" fill="#34d399" font-size="9.5" font-family="JetBrains Mono,monospace">Ch B</text>
      <text x="364" y="128" text-anchor="middle" fill="#94a3b8" font-size="8.5">عدد النبضات = السرعة والمسافة · تقدم A أو B = اتجاه الدوران</text>
    </svg>`,
    parts: [
      { name: { ar: 'قرص بصري/مغناطيسي وحساس ضوئي', en: 'Optical/Magnetic Code Disk' }, desc: { ar: 'يولّد عددًا ثابتًا من النبضات لكل لفة (مثلاً 1024 PPR).', en: 'Generates a fixed pulse count per revolution (e.g. 1024 PPR).' } },
      { name: { ar: 'القنوات A, B, Z والتغذية', en: 'Channels A, B, Z & Supply' }, desc: { ar: 'فرق 90° بين A و B يكشف الاتجاه، و Z تعطي نبضة مرجعية كل لفة.', en: '90° quadrature A/B detects direction; Z gives a once-per-rev index pulse.' } }
    ],
    howSteps: [
      { ar: 'يدور عمود الإنكودر مع الموتور عبر كوبلنج مرن.', en: 'The encoder shaft turns with the motor through a flexible coupling.' },
      { ar: 'يقرأ الـ VFD أو PLC النبضات لحساب السرعة الفعلية والموقع بدقة مليمترية.', en: 'The VFD or PLC counts pulses for closed-loop speed and millimeter positioning.' }
    ],
    wiringNote: { ar: 'استخدم كابل شيلد مزدوج ومؤرض من طرف واحد (اللوحة) وأبعده عن كابلات القوى.', en: 'Use twisted shielded cable earthed at the panel end, routed away from power cables.' }
  },

  breaker: {
    svg: `<svg viewBox="0 0 560 165" class="anat-svg" aria-label="القاطع الكهربي MCB">
      <rect x="6" y="6" width="548" height="153" rx="12" fill="#0b1220" stroke="#1e293b" stroke-width="1.5"/>
      <rect x="28" y="28" width="160" height="110" rx="8" fill="#450a0a" stroke="#ef4444" stroke-width="2"/>
      <text x="108" y="56" text-anchor="middle" fill="#fca5a5" font-size="10.5" font-weight="700">1. الفصل المغناطيسي</text>
      <text x="108" y="84" text-anchor="middle" fill="#fee2e2" font-size="9.5">ملف كهرومغناطيسي لحظي</text>
      <text x="108" y="108" text-anchor="middle" fill="#fbbf24" font-size="9">يفصل خلال مللي ثانية عند القصر</text>
      <rect x="200" y="28" width="160" height="110" rx="8" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>
      <text x="280" y="56" text-anchor="middle" fill="#fbbf24" font-size="10.5" font-weight="700">2. الفصل الحراري</text>
      <text x="280" y="84" text-anchor="middle" fill="#e2e8f0" font-size="9.5">شريحة ثنائية المعدن</text>
      <text x="280" y="108" text-anchor="middle" fill="#cbd5e1" font-size="9">تفصل عند الحمل الزائد المستمر</text>
      <rect x="372" y="28" width="160" height="110" rx="8" fill="#172554" stroke="#38bdf8" stroke-width="2"/>
      <text x="452" y="56" text-anchor="middle" fill="#7dd3fc" font-size="10.5" font-weight="700">3. حجرة إطفاء الشرارة</text>
      <text x="452" y="84" text-anchor="middle" fill="#e2e8f0" font-size="9.5">شرائح معدنية Arc Chute</text>
      <text x="452" y="108" text-anchor="middle" fill="#94a3b8" font-size="9">تبرد وتقسم القوس الكهربي</text>
    </svg>`,
    parts: [
      { name: { ar: 'ملف الفصل المغناطيسي (Short-Circuit Trip)', en: 'Magnetic Trip Solenoid' }, desc: { ar: 'يفصل فورًا عند القصر المباشر (تيار 5–10 أضعاف المقنن في منحنى C).', en: 'Trips instantaneously on short-circuit faults (5–10× In for Curve C).' } },
      { name: { ar: 'الشريحة الحرارية (Thermal Bimetal)', en: 'Thermal Bimetal Element' }, desc: { ar: 'تحمي الكابل من السخونة عند سحب تيار أكبر من المقنن لفترة.', en: 'Protects cables against sustained overload heating.' } },
      { name: { ar: 'حجرة إطفاء الشرارة (Arc Chute)', en: 'Arc Chute' }, desc: { ar: 'تطفئ الشرارة العالية بأمان عند قطع تيار القصر (مثلاً 6kA–50kA).', en: 'Safely quenches high-energy fault arcs up to the rated breaking capacity.' } }
    ],
    howSteps: [
      { ar: 'القاطع يحمي الكابل والدائرة قبل أن يحترق العزل.', en: 'The breaker protects cable insulation before thermal or fault damage occurs.' },
      { ar: 'منحنى B للإنارة، منحنى C للأحمال العامة والتحكم، ومنحنى D للمواتير والمحولات ذات تيار البدء العالي.', en: 'Curve B for resistive/lighting, Curve C for general loads, Curve D for high-inrush motors/transformers.' }
    ],
    wiringNote: { ar: 'لا ترفع قاطعًا فصَل بقصر قبل قياس العزل وفحص سبب القصر أولًا.', en: 'Never reclose a breaker that tripped on a short circuit before finding and clearing the fault.' }
  },

  plc: {
    svg: `<svg viewBox="0 0 560 175" class="anat-svg" aria-label="دورة عمل الـ PLC">
      <rect x="6" y="6" width="548" height="163" rx="12" fill="#0b1220" stroke="#1e293b" stroke-width="1.5"/>
      <rect x="24" y="34" width="128" height="106" rx="8" fill="#172554" stroke="#3b82f6" stroke-width="2"/>
      <text x="88" y="60" text-anchor="middle" fill="#93c5fd" font-size="10.5" font-weight="700">1. المداخل Inputs</text>
      <text x="88" y="84" text-anchor="middle" fill="#e2e8f0" font-size="9">أزرار · حساسات</text>
      <text x="88" y="102" text-anchor="middle" fill="#7dd3fc" font-size="9" font-family="JetBrains Mono,monospace">24VDC · 4–20mA</text>
      <line x1="152" y1="87" x2="188" y2="87" stroke="#38bdf8" stroke-width="2.5"/>
      <rect x="188" y="26" width="184" height="122" rx="8" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>
      <text x="280" y="52" text-anchor="middle" fill="#fbbf24" font-size="11" font-weight="700">2. المعالج CPU (Scan Cycle)</text>
      <text x="280" y="76" text-anchor="middle" fill="#fef3c7" font-size="9.5">قراءة المداخل ← تنفيذ اللدّر ← تحديث المخارج</text>
      <text x="280" y="102" text-anchor="middle" fill="#34d399" font-size="9.5" font-family="JetBrains Mono,monospace">RUN LED · SF/BF · 5–20 ms</text>
      <text x="280" y="126" text-anchor="middle" fill="#94a3b8" font-size="8.5">PROFINET / Modbus / CAN</text>
      <line x1="372" y1="87" x2="408" y2="87" stroke="#10b981" stroke-width="2.5"/>
      <rect x="408" y="34" width="128" height="106" rx="8" fill="#052e16" stroke="#10b981" stroke-width="2"/>
      <text x="472" y="60" text-anchor="middle" fill="#6ee7b7" font-size="10.5" font-weight="700">3. المخارج Outputs</text>
      <text x="472" y="84" text-anchor="middle" fill="#e2e8f0" font-size="9">ريلاهات · كونتاكتورات</text>
      <text x="472" y="102" text-anchor="middle" fill="#34d399" font-size="9" font-family="JetBrains Mono,monospace">Q0.0 · Q0.1 · VFD</text>
    </svg>`,
    parts: [
      { name: { ar: 'وحدة المعالجة المركزية (CPU)', en: 'Central Processing Unit (CPU)' }, desc: { ar: 'تنفذ برنامج التحكم (Ladder / FBD) آلاف المرات في الثانية.', en: 'Executes the user Ladder/FBD program continuously in millisecond scan cycles.' } },
      { name: { ar: 'كروت المداخل والمخارج (DI/DO/AI/AO)', en: 'Digital & Analogue I/O Modules' }, desc: { ar: 'تستقبل إشارات الحساسات 24V و 4–20mA وتُخرج أوامر التشغيل.', en: 'Reads 24 V switches and 4–20 mA transmitters and drives actuators.' } },
      { name: { ar: 'مصدر التغذية 24V DC والاتصالات', en: '24 V DC Power Supply & Comms' }, desc: { ar: 'يربط الـ PLC بشاشات HMI والإنفرترات عبر PROFINET أو Modbus.', en: 'Connects the PLC to HMIs and drives via PROFINET/Modbus/PROFIBUS.' } }
    ],
    howSteps: [
      { ar: 'يقرأ الـ PLC حالة كل المداخل (DI/AI) في بداية دورة المسح (Scan).', en: 'Reads all physical inputs into the input image table.' },
      { ar: 'ينفذ سطور اللدّر (Ladder) والتايمرات والكونترات.', en: 'Solves the Ladder logic, timers, counters and interlocks.' },
      { ar: 'يحدّث المخارج (Q) فورًا لتشغيل الريلاهات أو إرسال أمر سرعة للـ VFD.', en: 'Updates physical outputs to drive relays, valves, or VFD commands.' }
    ],
    wiringNote: { ar: 'استخدم دائمًا ريلاي وسيط (Interface Relay) بين خرج الـ PLC وملفات الكونتاكتورات 220V.', en: 'Always isolate PLC outputs from 220 V contactor coils using interface relays.' }
  },

  sensor: {
    svg: `<svg viewBox="0 0 560 165" class="anat-svg" aria-label="حساس التقارب PNP/NPN">
      <rect x="6" y="6" width="548" height="153" rx="12" fill="#0b1220" stroke="#1e293b" stroke-width="1.5"/>
      <rect x="34" y="42" width="174" height="82" rx="10" fill="#1e293b" stroke="#10b981" stroke-width="2"/>
      <rect x="184" y="46" width="20" height="74" rx="4" fill="#f59e0b"/>
      <text x="110" y="76" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700">حساس تقارب حثي</text>
      <text x="110" y="98" text-anchor="middle" fill="#34d399" font-size="9.5" font-family="JetBrains Mono,monospace">BN:+24V · BU:0V · BK:OUT</text>
      <!-- Sensing field -->
      <path d="M214 60 q18 23 0 46" fill="none" stroke="#38bdf8" stroke-width="2.2"/>
      <path d="M226 52 q24 31 0 62" fill="none" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="4 3"/>
      <!-- Metal Target -->
      <rect x="262" y="54" width="38" height="58" rx="4" fill="#94a3b8" stroke="#e2e8f0" stroke-width="1.8"/>
      <text x="281" y="130" text-anchor="middle" fill="#cbd5e1" font-size="9">هدف معدني</text>
      <!-- Wiring Box -->
      <rect x="330" y="30" width="202" height="106" rx="8" fill="#111827" stroke="#334155" stroke-width="1.8"/>
      <text x="431" y="54" text-anchor="middle" fill="#fbbf24" font-size="10.5" font-weight="700">الفرق بين PNP و NPN</text>
      <text x="431" y="82" text-anchor="middle" fill="#34d399" font-size="9.5">PNP (الشائع): السلك الأسود يخرج +24V</text>
      <text x="431" y="106" text-anchor="middle" fill="#7dd3fc" font-size="9.5">NPN: السلك الأسود يوصل 0V (أرضي)</text>
    </svg>`,
    parts: [
      { name: { ar: 'ملف المذبذب الأمامي (Sensing Face)', en: 'Oscillator Sensing Coil' }, desc: { ar: 'يولّد مجالًا كهرومغناطيسيًا يتأثر عند اقتراب أي معدن (مسافة 2–15 مم).', en: 'Emits an electromagnetic field damped when a metal target approaches.' } },
      { name: { ar: 'مرحلة الخرج (PNP / NPN) ولمبة LED', en: 'Output Stage & Status LED' }, desc: { ar: 'تُخرج إشارة رقمية للـ PLC وتضيء لمبة صفراء على جسم الحساس وقت الالتقاط.', en: 'Switches the black output wire and lights the yellow indicator LED.' } }
    ],
    howSteps: [
      { ar: 'وصل البني (BN) إلى +24V والأزرق (BU) إلى 0V والأسود (BK) إلى مدخل الـ PLC أو الريلاي.', en: 'Wire Brown to +24 V, Blue to 0 V, and Black to the PLC input or relay.' },
      { ar: 'عند اقتراب المعدن تضئ لمبة الحساس ويظهر +24V على السلك الأسود (في نوع PNP).', en: 'When metal enters sensing range, the LED lights and Black switches to +24 V (PNP).' }
    ],
    wiringNote: { ar: 'لا توصل حساس تقارب مباشر على ملف كونتاكتور 220V — الحساس يتحمل ~200mA فقط.', en: 'Never drive a heavy contactor directly — typical sensor output rating is ~200 mA max.' }
  }
};
