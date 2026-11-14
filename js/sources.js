// 共用：資料來源 / 延伸閱讀 footer 注入
// 用法：在任何 <body data-tool="energy"> 的頁面引入 main.js 即可自動掛上對應的 footer。
// 若頁面已存在 .sources-section（如 hand-tools 已 hardcode），則跳過避免重複。

window.SOURCES = {
  // ---------- 共用平台來源（每個工具都會包含的基底）----------
  _platform: [
    { tag: 'CURR', text: '教育部《十二年國民基本教育課程綱要 — 科技領域》生活科技第四學習階段。學習內容 生 P-IV-3「手工具的操作與使用」、生 P-IV-5「材料的選用與加工處理」、生 P-IV-6「常用的機具操作與使用」；學習表現 設 c-IV-1「能運用設計流程，實際設計並製作科技產品以解決問題」。', url: 'https://cirn.k12ea.gov.tw/' },
    { tag: 'HLE',  text: '翰林版《國中生活科技》1上–3下（K0–K5 各章節對應實作）。', url: 'https://www.hle.com.tw/' },
  ],

  // ---------- 各工具 ----------
  scrollsaw: [
    { tag: 'OSHA', text: 'U.S. OSHA 29 CFR 1910.213《Woodworking machinery requirements》— 木工機械的一般規定（圓鋸、帶鋸、刨床等的防護）。', url: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.213' },
    { tag: 'WIKI', text: 'Wikimedia Commons — 公開授權圖片庫（本平台所用圖片的授權與出處見 LICENSE_IMAGES.md）。', url: 'https://commons.wikimedia.org/' },
  ],

  solder: [
    { tag: 'IPC', text: 'IPC-A-610《Acceptability of Electronic Assemblies》— IPC 的電子組裝件允收標準。', url: 'https://www.ipc.org/' },
    { tag: 'DRS', text: 'University of Illinois Division of Research Safety《Soldering Safety》— 焊接作業的通風、含鉛焊料毒性與盡量改用無鉛焊料。', url: 'https://www.drs.illinois.edu/Page/SafetyLibrary/SolderingSafety' },
    { tag: 'MIT', text: 'MIT EHS《Soldering Safety and Health Guidelines》（EHS-0167）— 焊接煙霧、助焊劑與含鉛焊料的危害，以及通風與個人防護。', url: 'https://ehs.mit.edu/wp-content/uploads/EHS-0167.pdf' },
    { tag: 'IEC', text: 'IEC 60068-2-20 — 帶引線元件的可焊性與耐焊接熱試驗方法（IEC 環境試驗系列標準）。', url: 'https://webstore.iec.ch/' },
    { tag: 'HAKKO', text: 'Hakko《FX-888D Instruction Manual》— 溫度設定範圍 200–480 °C（400–899 °F），出廠預設 399 °C（750 °F）（Pololu 轉載的原廠說明書 PDF）。', url: 'https://www.pololu.com/file/0J877/hakko-fx-888d-instruction-manual.pdf' },
    { tag: 'MOHW', text: '衛生福利部〈從廚房到浴室 守護兒童遠離燒燙傷危機〉— 燙傷應變五大原則「沖、脫、泡、蓋、送」。', url: 'https://www.mohw.gov.tw/cp-7172-84404-1.html' },
    { tag: 'NFA', text: '內政部消防署 — 燙傷緊急處理。', url: 'https://www.nfa.gov.tw/pro/index.php?code=list&flag=detail&ids=113&article_id=905' },
    { tag: 'ILCOR', text: 'ILCOR CoSTR：燙傷以流動冷水冷卻的時間（系統性回顧）。', url: 'https://costr.ilcor.org/document/duration-of-cooling-with-water-for-thermal-burns-as-a-first-aid-intervention-fa-770-systematic-review' },
  ],

  breadboard: [
    { tag: 'IPC', text: 'IPC/WHMA-A-620《Requirements and Acceptance for Cable and Wire Harness Assemblies》— 線纜與線束組裝的要求與允收標準。', url: 'https://www.ipc.org/' },
    { tag: 'NFPA', text: 'NFPA 70《National Electrical Code》— 美國國家電氣法規。', url: 'https://www.nfpa.org/' },
  ],

  printer3d: [
    { tag: 'PRUSA', text: 'Prusa Research《Prusa Knowledge Base》— 原廠的 3D 列印與 PrusaSlicer 知識庫。', url: 'https://help.prusa3d.com/' },
    { tag: 'CREAL', text: 'Creality 官方網站 — Ender-3 系列 3D 印表機原廠。', url: 'https://www.creality.com/' },
  ],

  frc: [
    { tag: 'FIRST', text: 'FIRST Robotics Competition 官方網站 — 高中機器人競賽計畫介紹。', url: 'https://www.firstinspires.org/programs/frc/' },
    { tag: 'WPILIB', text: 'WPILib Docs（FRC 標準函式庫）— 程式設計、PID、Path Planning 教學。', url: 'https://docs.wpilib.org/' },
    { tag: 'CTRE', text: 'CTR Electronics 官方網站 — FRC 機器人控制系統元件廠商。', url: 'https://store.ctr-electronics.com/' },
  ],

  steam: [
    { tag: 'UNI', text: 'Unicode Consortium《C0 Controls and Basic Latin》字元表（U+0000–U+007F；U+0041〔十進位 65〕為 LATIN CAPITAL LETTER A）。', url: 'https://www.unicode.org/charts/PDF/U0000.pdf' },
    { tag: 'UNI', text: 'Unicode FAQ《UTF-8, UTF-16, UTF-32 & BOM》— UTF-8 以 1 至 4 個位元組表示一個字元。', url: 'https://www.unicode.org/faq/utf_bom.html' },
    { tag: 'CS', text: 'CS Unplugged（University of Canterbury，CC BY-SA 4.0）— 不插電運算思維教學活動。', url: 'https://www.csunplugged.org/' },
    { tag: 'ALGO', text: 'Cormen 等著《Introduction to Algorithms》（MIT Press）— 演算法教科書。', url: 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/' },
    { tag: 'ISO', text: 'ISO 16:1975《Acoustics — Standard tuning frequency (Standard musical pitch)》— A4 = 440 Hz 標準音高。', url: 'https://www.iso.org/standard/3601.html' },
    { tag: 'PHYS', text: 'OpenStax《College Physics 2e》— 開放取用的大學物理教科書。', url: 'https://openstax.org/details/books/college-physics-2e' },
    { tag: 'CURR', text: '教育部十二年國教課程綱要 — 科技領域核心素養 科-J-A2「運用科技工具，理解與歸納問題」；資訊科技 資 A-IV-3「基本演算法的介紹」、資 D-IV-2「數位資料的表示方法」；自然科學 Ka「波動、光及聲音」；數學 N「數與量」。', url: 'https://cirn.k12ea.gov.tw/' },
  ],

  lasercut: [
    { tag: 'THESIS', text: '趙珩宇（2019）《科技╱自造教室的雷射切割機之細懸浮微粒研究》，國立臺灣師範大學科技應用與人力資源發展學系碩士論文（指導教授：林坤誼）。以臺北市兩所學校的雷射切割機實測：加工時 PM2.5 皆高於環保署規定之安全數值 35 μg/m³，其中密集板雷射雕刻平均值可達 856.95 μg/m³、壓克力達 210.45 μg/m³；加工後降至安全範圍所需時間超過一分鐘。', url: 'https://ndltd.ncl.edu.tw/cgi-bin/gs32/gsweb.cgi/login?o=dnclcdr&s=id=%22107NTNU5036036%22.&searchmode=basic' },
    { tag: 'CHAS', text: 'Munoz, A., Schmidt, J., Suffet, I.H.M., & Tsai, C.S.-J. (2023)《Characterization of Emissions from Carbon Dioxide Laser Cutting Acrylic Plastics》, Journal of Chemical Health & Safety — 60 W CO₂ 切壓克力逸散 10–420 nm 奈米顆粒；排煙可抽走氣體但擋不住開蓋瞬間的顆粒，建議切完後延長排煙時間再開蓋。', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10369487/' },
    { tag: 'AAQR', text: 'Aerosol and Air Quality Research (2024)《Respirable Particles and Gas Contaminants Emissions from a Desktop Laser Cutter and Engraver》— 桌上型雷切機的可呼吸性顆粒與氣態污染物排放，並評估通風控制成效。', url: 'https://aaqr.org/articles/aaqr-24-02-oa-0032' },
    { tag: 'OSHA', text: 'U.S. OSHA《Laser Hazards》— 雷射危害概覽（含 OSHA 與美國雷射學會 LIA 的合作安全資源）。', url: 'https://www.osha.gov/laser-hazards' },
    { tag: 'IEC', text: 'IEC 60825-1:2014《Safety of laser products — Part 1: Equipment classification and requirements》— 雷射產品的安全分級與要求。', url: 'https://webstore.iec.ch/en/publication/3587' },
    { tag: 'NIOSH', text: 'NIOSH《Control of Smoke From Laser/Electric Surgical Procedures》（HC11）— 手術雷射／電燒煙霧的控制方法（局部排氣搭配全室通風）。', url: 'https://www.cdc.gov/niosh/docs/hazardcontrol/hc11.html' },
    { tag: 'HLE',  text: '趙珩宇《雷射切割課程》教學文（livingtech.education, 2017）— 七步驟流程與三種加工方式的課堂實作紀錄。', url: 'https://livingtech.education/2017/02/07/%E9%9B%B7%E5%B0%84%E5%88%87%E5%89%B2%E8%AA%B2%E7%A8%8B/' },
    { tag: 'CURR', text: '教育部十二年國教科技領域課程綱要 — 生 P-IV-5「材料的選用與加工處理」、生 P-IV-6「常用的機具操作與使用」。', url: 'https://cirn.k12ea.gov.tw/' },
  ],

  mechatronics: [
    { tag: 'ARDU', text: 'Arduino 官方文件（docs.arduino.cc）— 微控制器類比輸出說明頁。', url: 'https://docs.arduino.cc/learn/microcontrollers/analog-output/' },
    { tag: 'CTRL', text: 'Åström & Murray《Feedback Systems: An Introduction for Scientists and Engineers》(Princeton, 開放取用) — 比例／微分控制與過度增益振盪的理論依據。', url: 'https://www.cds.caltech.edu/~murray/amwiki/' },
    { tag: 'HCSR', text: 'HC-SR04 超音波模組 Datasheet — 量測範圍約 2–400 cm、波束角約 15°、盲區與時序規格。', url: 'https://www.handsontec.com/dataspecs/HC-SR04-Ultrasonic.pdf' },
    { tag: 'IPC', text: 'IPC/WHMA-A-620《Requirements and Acceptance for Cable and Wire Harness Assemblies》— 線纜與線束組裝的要求與允收標準。', url: 'https://www.ipc.org/' },
    { tag: 'CURR', text: '教育部十二年國教科技領域課程綱要 — 生 A-IV-5「日常科技產品的電與控制應用」、設 c-IV-1「能運用設計流程，實際設計並製作科技產品以解決問題」；3 下統整專題「自動化裝置」。', url: 'https://cirn.k12ea.gov.tw/' },
  ],

  'emerging-tech': [
    { tag: 'NIST', text: 'NIST 人臉辨識技術評測（FRTE／FATE，原名 Face Recognition Vendor Test，FRVT）— 各家演算法誤接受、誤拒絕表現的實測評比（NIST 報告用的名稱是 FMR／FNMR）。本模組分布為教學示意值，非廠商實測數據。', url: 'https://www.nist.gov/programs-projects/face-technology-evaluations-frtefate' },
    { tag: 'ISO', text: 'ISO/IEC 19795-1:2021《Information technology — Biometric performance testing and reporting — Part 1: Principles and framework》— 生物辨識效能測試與報告的通則。', url: 'https://www.iso.org/standard/73515.html' },
    { tag: 'PDPA', text: '中華民國《個人資料保護法》— 生物特徵屬個人資料，蒐集處理須符合特定目的與當事人同意等要件。', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0050021' },
    { tag: 'AIRMF', text: 'NIST AI 100-1《AI Risk Management Framework》（AI RMF 1.0）— NIST 的人工智慧風險管理框架。', url: 'https://www.nist.gov/itl/ai-risk-management-framework' },
    { tag: 'MILG', text: 'Milgram & Kishino《A Taxonomy of Mixed Reality Visual Displays》(1994) — 虛實連續體（Reality–Virtuality Continuum），VR／AR／MR 分類的原始依據。', url: 'https://search.ieice.org/bin/summary.php?id=e77-d_12_1321' },
    { tag: 'ASHRAE', text: 'ASHRAE Standard 55《Thermal Environmental Conditions for Human Occupancy》— 室內舒適溫濕度範圍，作為節能控制策略的舒適度底線。', url: 'https://www.ashrae.org/technical-resources/bookstore/standard-55-thermal-environmental-conditions-for-human-occupancy' },
    { tag: 'EBA', text: '經濟部能源署 能源統計專區 —《能源統計手冊》《能源統計月報》等能源統計刊物。', url: 'https://www.esist.org.tw/' },
    { tag: 'CURR', text: '教育部十二年國教科技領域課程綱要 — 生 A-IV-6「新興科技的應用」、生 S-IV-1「科技與社會的互動關係」；核心素養 科-J-C1「理解科技與人文議題，培養科技發展衍生之守法觀念與公民意識」。', url: 'https://cirn.k12ea.gov.tw/' },
    { tag: 'REDC', text: '中華民國紅十字會 — 急救訓練資訊。', url: 'https://www.redcross.org.tw/home.jsp?serno=202202180035' },
  ],

  onshape: [
    { tag: 'OS',   text: 'Onshape Learning Center 官方學習資源（Sketch、Feature、Assembly、Drawings）。', url: 'https://learn.onshape.com/' },
    { tag: 'CAD', text: '趙珩宇 YouTube 頻道（含 Onshape 教學播放清單）。', url: 'https://www.youtube.com/@henrychao521' },
    { tag: 'ONS', text: 'Onshape Help — Mates 結合。', url: 'https://cad.onshape.com/help/Content/Assembly/mates.htm' },
    { tag: 'ONS', text: 'Onshape Help — Extrude 擠出。', url: 'https://cad.onshape.com/help/Content/PartStudio/extrude.htm' },
    { tag: 'ONS', text: 'Onshape Help — Mate connector 結合連接器。', url: 'https://cad.onshape.com/help/Content/Assembly/assembly_mate_connector.htm' },
  ],

  drill: [
    { tag: 'OSHA', text: 'U.S. OSHA 29 CFR 1910.243《Portable Powered Tools》— 手電鑽防護與使用規範。', url: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.243' },
    { tag: 'MMS', text: '《Machinery\'s Handbook》（Industrial Press）— 機械加工參考手冊。', url: 'https://industrialpress.com/' },
    { tag: 'OSHA-D', text: 'U.S. OSHA Hand and Power Tools booklet（OSHA 3080）— 手持動力工具一般安全規範。', url: 'https://www.osha.gov/sites/default/files/publications/OSHA3080.pdf' },
    { tag: 'MAKITA', text: 'Makita DF002G 充電式起子電鑽 產品資料（台灣牧田）。', url: 'https://makita.com.tw/wp-content/uploads/2020/10/DF002GD201-information.pdf' },
    { tag: 'MAKITA', text: 'Makita DF012D 充電式起子機 產品資料（台灣牧田）。', url: 'https://makita.com.tw/wp-content/uploads/2017/10/df012-information.pdf' },
    { tag: 'BOSCH', text: 'Bosch GSR 120-LI 鋰電起子電鑽（台灣博世）。', url: 'https://www.bosch-pt.com.tw/tw/zh/products/gsr-120-li-06019G80C1' },
    { tag: 'B+D', text: 'BLACK+DECKER 官方支援中心（依型號提供產品使用手冊）。', url: 'https://support.blackanddecker.com/hc/en-us' },
  ],

  'drill-press': [
    { tag: 'OSHA', text: 'U.S. OSHA 29 CFR 1910.212《General requirements for all machines》— 機械防護（護罩），以及固定式機械須牢固錨定。', url: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.212' },
    { tag: 'MMS', text: '《Machinery\'s Handbook》（Industrial Press）— 機械加工參考手冊。', url: 'https://industrialpress.com/' },
    { tag: 'POW', text: 'Powermatic 官方網站 — 木工機械（含鑽床）廠商。', url: 'https://www.powermatic.com/' },
    { tag: 'OSHA', text: 'OSHA eTools《Woodworking: Drill Press》。', url: 'https://www.osha.gov/etools/woodworking/production/machines-tools/drill-press' },
    { tag: 'WIKI', text: '維基百科〈高速鋼〉、〈回火〉。', url: 'https://zh.wikipedia.org/wiki/%E9%AB%98%E9%80%9F%E9%8B%BC' },
    { tag: 'COMMONS', text: 'Wikimedia Commons《Tempering colors in steel》回火色對照圖。', url: 'https://commons.wikimedia.org/wiki/File:Tempering_colors_in_steel.jpg' },
  ],

  sander: [
    { tag: 'OSHA', text: 'U.S. OSHA 29 CFR 1910.243《Guarding of portable powered tools》— (a)(3) 手持砂帶機的捲入點護罩、(c) 手持砂輪的防護。', url: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.243' },
    { tag: 'OSHA', text: 'U.S. OSHA《Combustible Dust: An Explosion Hazard》— 可燃性粉塵爆炸危害專題。', url: 'https://www.osha.gov/combustible-dust' },
    { tag: 'ISO', text: 'ISO 4287:1997《Geometrical Product Specifications — Surface texture》— Ra 粗糙度量測標準（此版已由 ISO 21920-2:2021 取代）。', url: 'https://www.iso.org/standard/10132.html' },
    { tag: 'REXON', text: '力山 BD46A 桌上型圓盤砂帶機 產品頁。', url: 'https://rexon-taiwan.com.tw/portfolio-item/bd46a-4x6%E6%A1%8C%E4%B8%8A%E5%9E%8B%E5%9C%93%E7%9B%A4-%E7%A0%82%E5%B8%B6%E6%A9%9F/' },
    { tag: 'REXON', text: '力山 BD69 圓盤砂帶機 產品頁。', url: 'https://rexon-taiwan.com.tw/portfolio-item/bd69-6x9%E5%9C%93%E7%9B%A4-%E7%A0%82%E5%B8%B6%E6%A9%9F%E9%99%84%E8%85%B3%E6%9E%B6/' },
    { tag: 'WEN', text: 'WEN 6502T 砂帶／圓盤砂磨機 產品頁。', url: 'https://wenproducts.com/products/wen-6502t-4-3-amp-4-x-36-in-belt-and-6-in-disc-sander' },
    { tag: 'RIKON', text: 'RIKON 50-112 4″×36″ 砂帶／6″ 砂盤機 產品頁。', url: 'https://rikontools.com/product/model-50-112-4-x-36-belt-6-disc-sander/' },
    { tag: 'MAKITA', text: 'Makita 9403 砂帶機 產品頁。', url: 'https://www.makitatools.com/products/details/9403' },
    { tag: 'LAW', text: '《職業安全衛生設施規則》第 56 條（鑽孔機等旋轉刃具作業，勞工手指有觸及之虞者不得使用手套）、第 62 條（研磨機之使用）、第 188 條（存有可燃性粉塵等致有爆炸、火災之虞之場所，應有通風、換氣、除塵等設施）。', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=N0060009' },
    { tag: 'OSHA', text: 'OSHA 3170《Safeguarding Equipment and Protecting Employees from Amputations》。', url: 'https://www.osha.gov/sites/default/files/publications/OSHA3170.pdf' },
    { tag: 'OSHA', text: 'OSHA《Wood Dust: Hazards / Standards》。', url: 'https://www.osha.gov/wood-dust/hazards' },
    { tag: 'CCOHS', text: '加拿大職業健康安全中心 CCOHS — 刃具與手套安全。', url: 'https://www.ccohs.ca/oshanswers/safety_haz/sharp_blades.html' },
    { tag: 'OSHC', text: '香港職業安全健康局《正確選擇及使用防護手套》PDF。', url: 'https://www.oshc.org.hk/oshc_data/files/greencross/2021/July%202021%20%E2%80%93%2010_%20Proper%20Selection%20and%20Use%20of%20Protective%20Gloves%20for%20Mechanical%20hazard%20and%20Chemical%20hazard.pdf' },
  ],

  'structure-sim': [
    { tag: 'TEXT', text: 'Beer & Johnston《Mechanics of Materials》（McGraw Hill）— 材料力學教科書。', url: 'https://www.mheducation.com/' },
    { tag: 'BRIDG', text: 'Wai-Fah Chen、Lian Duan 編《Bridge Engineering Handbook》— 橋梁工程參考手冊（Routledge 書頁）。', url: 'https://www.routledge.com/Bridge-Engineering-Handbook-3-volume-set/Chen-Duan/p/book/9780367263447' },
    { tag: 'NCREE', text: '國家地震工程研究中心《921 震災橋梁資料：烏溪橋震害情況》。', url: 'https://www.ncree.org/921_bridge_project/BridgeData/%E7%83%8F%E6%BA%AA%E6%A9%8B/%E7%83%8F%E6%BA%AA%E6%A9%8B%E9%9C%87%E5%AE%B3%E6%83%85%E6%B3%81.htm' },
    { tag: 'CECI', text: '中華顧問工程司《工程叢書》— 921 橋梁震損與修復。', url: 'https://www.ceci.org.tw/book/58/ch58_2.htm' },
  ],

  'simple-machines': [
    { tag: 'TEXT', text: 'Hibbeler《Engineering Mechanics: Statics》（Pearson）— 工程靜力學教科書。', url: 'https://www.pearson.com/' },
    { tag: 'PHYS', text: 'OpenStax《College Physics 2e》9.5 Simple Machines — 簡單機械（槓桿、滑輪、楔、螺旋等）與機械利益（MA）。', url: 'https://openstax.org/books/college-physics-2e/pages/9-5-simple-machines' },
  ],

  mechanism: [
    { tag: 'TEXT', text: 'Norton《Design of Machinery》（McGraw Hill）— 機構設計教科書。', url: 'https://www.mheducation.com/' },
    { tag: 'AGMA', text: 'AGMA（American Gear Manufacturers Association，美國齒輪製造商協會）— 齒輪標準制定組織，現與 ABMA 合組 Motion + Power Manufacturers Alliance（MPMA）。', url: 'https://motionpower.org/' },
  ],

  energy: [
    { tag: 'EBA',  text: '經濟部能源署《能源統計月報》（台灣各能源類型發電量、佔比）。', url: 'https://www.esist.org.tw/' },
    { tag: 'TPC', text: '台灣電力公司官方網站 — 電力供需與電網供電資訊。', url: 'https://www.taipower.com.tw/' },
    { tag: 'IEA', text: 'International Energy Agency《Renewables 2024》— 再生能源分析與至 2030 年的預測報告。', url: 'https://www.iea.org/reports/renewables-2024' },
    { tag: 'MOENV', text: '環境部氣候變遷署 事業溫室氣體排放量資訊平台 — 溫室氣體排放係數等盤查登錄資料。', url: 'https://ghgregistry.moenv.gov.tw/' },
    { tag: 'NTSEC', text: '國立臺灣科學教育館〈科學檢測：可見光與不可見光的奧秘〉— 光是電磁波，介紹紫外線、可見光等的波長範圍。', url: 'https://www.ntsec.edu.tw/The_Eye_of_Science/exhibit02-02.html' },
    { tag: 'NASA', text: 'NASA Science《Introduction to the Electromagnetic Spectrum》。', url: 'https://science.nasa.gov/ems/01_intro/' },
    { tag: 'MOEAEA', text: '經濟部能源署《電力排碳係數》（114 年度 0.467 kg CO₂e/度）。', url: 'https://www.moeaea.gov.tw/ecw/populace/content/ContentDesc.aspx?menu_id=27028' },
    { tag: 'RSPRC', text: '臺大風險社會與政策研究中心 — 能源轉型研究。', url: 'https://rsprc.ntu.edu.tw/web/research/research_in.jsp?lang=tw&rp_id=RP1741944880461' },
  ],

  powertrain: [
    { tag: 'EPA', text: 'U.S. EPA／DOE 油耗網站（fueleconomy.gov）— 美國各車型油耗與電耗資料。', url: 'https://www.fueleconomy.gov/' },
    { tag: 'IEA-EV', text: 'IEA《Global EV Outlook 2024》— 全球電動車發展年度報告。', url: 'https://www.iea.org/reports/global-ev-outlook-2024' },
    { tag: 'EBA-T', text: '經濟部能源署《車輛油耗指南》與電動車能效查詢。', url: 'https://www.moeaea.gov.tw/ECW/populace/content/wfrmStatistics.aspx?type=5&menu_id=1303&sub_menu_id=5755' },
    { tag: 'MOEAEA', text: '經濟部能源署《電力排碳係數》（114 年度 0.467 kg CO₂e/度）。', url: 'https://www.moeaea.gov.tw/ecw/populace/content/ContentDesc.aspx?menu_id=27028' },
  ],

  'hydraulic-arm': [
    { tag: 'ISO', text: 'ISO 4413:2010《Hydraulic fluid power — General rules and safety requirements for systems and their components》— 液壓系統與元件的一般規則與安全要求。', url: 'https://www.iso.org/standard/44781.html' },
    { tag: 'TEXT', text: 'Esposito《Fluid Power with Applications》（Pearson）— 流體動力（液壓與氣壓）教科書。', url: 'https://www.pearson.com/' },
    { tag: 'HLE-A', text: '翰林版生活科技附件 3《液壓手臂製作》紙模 + 注射器組件清單。', url: 'https://www.hle.com.tw/' },
    { tag: 'VOLVO', text: 'Volvo CE《Understanding excavator hydraulics》— 挖土機液壓系統。', url: 'https://www.volvoce.com/en-us/discover/technologies-and-solutions/2025/understanding-excavator-hydraulics-part-1/' },
  ],

  microcontroller: [
    { tag: 'ARDU', text: 'Arduino 官方文件《UNO R3》— 板子介紹、技術規格、腳位圖與資料表。', url: 'https://docs.arduino.cc/hardware/uno-rev3/' },
    { tag: 'MBIT', text: 'Micro:bit Educational Foundation《Hardware》技術文件 — micro:bit 板子的硬體說明。', url: 'https://tech.microbit.org/hardware/' },
    { tag: 'ESP', text: 'Espressif《ESP32 Technical Reference Manual》— ESP32 晶片的硬體模組與暫存器技術參考手冊。', url: 'https://documentation.espressif.com/esp32_technical_reference_manual_en.pdf' },
    { tag: 'HCSR', text: 'HC-SR04 超音波感測器 Datasheet — 頻率 40 kHz、量測距離 2 cm–4 m、誤差 ±3 mm。', url: 'https://www.handsontec.com/dataspecs/HC-SR04-Ultrasonic.pdf' },
  ],

  orthographic: [
    { tag: 'CNS', text: 'CNS 3《工程製圖（一般準則）》— 中華民國國家標準的工程製圖通則。', url: 'https://www.cnsonline.com.tw/' },
    { tag: 'ISO',  text: 'ISO 128-1:2020《Technical product documentation (TPD) — General principles of representation — Part 1》（工程圖表示法通則；舊版名稱為 Technical drawings — General principles of presentation）。', url: 'https://www.iso.org/standard/65296.html' },
    { tag: 'TEXT', text: '林昭智《工程圖學》、Bertoline《Fundamentals of Graphics Communication》。', url: '' },
  ],

  'design-process': [
    { tag: 'IDEO', text: 'IDEO.org Design Kit〈What is Human-Centered Design?〉— 人本設計的靈感（Inspiration）、發想（Ideation）、執行（Implementation）三階段。', url: 'https://www.designkit.org/human-centered-design.html' },
    { tag: 'STAN', text: 'Stanford d.school《Design Thinking Bootleg》— 以同理、定義、發想、原型、測試五模式組成的設計思考方法卡。', url: 'https://dschool.stanford.edu/tools/design-thinking-bootleg' },
    { tag: 'BIOS', text: '各案例之原廠歷史頁面與當事人自傳（見每張案例卡片底部「📚 來源」欄）。', url: '' },
    { tag: 'DC', text: 'Design Council《The Double Diamond》。', url: 'https://www.designcouncil.org.uk/resources/the-double-diamond/' },
  ],

  'hand-tools': [
    { tag: 'OSHA', text: 'U.S. OSHA 29 CFR 1910.242《Hand and portable powered tools and equipment, general》— 雇主須負責工具與設備的安全狀況。', url: 'https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.242' },
    { tag: 'CURR', text: '教育部《十二年國教課程綱要・科技領域》生 P-IV-3「手工具的操作與使用」、生 P-IV-5「材料的選用與加工處理」。', url: 'https://cirn.k12ea.gov.tw/' },
    { tag: 'HLE',  text: '翰林版《國中生活科技 1 上》K3「設計與製作的基礎」。', url: 'https://www.hle.com.tw/' },
    { tag: 'LV', text: 'Lee Valley Tools〈Files and Rasps〉文章 — 銼刀與木銼介紹。', url: 'https://www.leevalley.com/en-ca/learn/articles/files-and-rasps' },
    { tag: 'ASME', text: 'ASME B107.100《Flat Wrenches》— 組合扳手的一般、尺寸、性能與安全要求。', url: 'https://www.asme.org/codes-standards/find-codes-standards/b107-100-flat-wrenches' },
  ],
};

// 把工具的來源清單渲染成標準的 dark footer block
function _renderSourcesBlock(toolId) {
  const lib = window.SOURCES[toolId];
  if (!lib || !lib.length) return null;
  const platform = window.SOURCES._platform || [];
  const all = [...lib, ...platform];

  const section = document.createElement('section');
  section.className = 'sources-section';
  section.style.cssText = 'background:#0F172A;color:#CBD5E1;padding:28px 22px;margin:36px auto;border-radius:14px;font-size:13px;line-height:1.8;max-width:1200px';

  const li = all.map((s, i) => {
    const linkText = s.url
      ? `<a href="${s.url}" target="_blank" rel="noopener" style="color:#93C5FD;text-decoration:none">${s.text}</a>`
      : s.text;
    return `<li id="src-${toolId}-${i + 1}" style="margin-bottom:6px"><span style="display:inline-block;min-width:54px;background:#1E293B;color:#FBBF24;font-family:Inter,sans-serif;font-size:10.5px;padding:1px 8px;border-radius:4px;margin-right:8px;text-align:center;letter-spacing:.05em">${s.tag}</span>${linkText}</li>`;
  }).join('');

  section.innerHTML = `
    <details>
      <summary style="cursor:pointer;font-size:15px;font-weight:700;color:#FBBF24;list-style:none">📚 資料來源與延伸閱讀（點此展開 ${all.length} 條）</summary>
      <ol style="padding-left:0;margin-top:14px;list-style:none">${li}</ol>
      <p style="margin-top:14px;font-size:12px;color:#64748B">📝 教學內容為「教師示範用簡化版」，實際操作仍應以教師現場示範、廠商隨機文件、勞安署正式規範為準。對任何內容有疑慮，歡迎開 <a href="https://github.com/henrychao521/livingtech-tools/issues" target="_blank" rel="noopener" style="color:#93C5FD">GitHub Issue</a>。</p>
    </details>
  `;
  return section;
}

// 自動掛載：DOM ready 後，根據 <body data-tool="xxx"> 注入對應的 footer
document.addEventListener('DOMContentLoaded', () => {
  const toolId = document.body.dataset.tool;
  if (!toolId) return;
  // 若頁面已有 .sources-section（如 hand-tools 已 hardcode），跳過避免重複
  if (document.querySelector('.sources-section')) return;
  const section = _renderSourcesBlock(toolId);
  if (!section) return;
  const main = document.querySelector('main');
  if (main) {
    main.appendChild(section);
  } else {
    document.body.appendChild(section);
  }
});
