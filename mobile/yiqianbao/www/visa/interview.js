// Local-only visa interview / submission Q&A preparation.
// Answers stay in this browser's localStorage and are never uploaded.
(() => {
  "use strict";

  const LANG_KEY = "usaciv.lang";
  const STORAGE_KEY = "twifa.interview.v1";
  const qp = new URLSearchParams(location.search);
  const storedLang = localStorage.getItem(LANG_KEY);
  let lang = qp.get("lang") === "zh" || qp.get("lang") === "en"
    ? qp.get("lang")
    : storedLang === "zh" || storedLang === "en"
      ? storedLang
      : "zh";
  if (qp.get("lang") === "zh" || qp.get("lang") === "en") localStorage.setItem(LANG_KEY, lang);

  const LABEL = {
    disclaimer: {
      zh: "本页为面谈/递签信息整理工具，不是法律意见、签证代办或培训服务，也不保证任何签证结果；请如实准备，并以目的地使领馆和官方签证网站为准。",
      en: "General information and a local interview/submission preparation tool only; not legal advice, visa representation or coaching and no visa outcome is guaranteed. Prepare truthfully and follow the destination mission and official visa website.",
    },
    empty: { zh: "当前筛选没有匹配的问题。", en: "No questions match the current filters." },
    count: { zh: "{n} 个问题", en: "{n} question(s)" },
    progress: { zh: "已准备 {checked} / {n} · 已填写 {written} / {n}", en: "{checked} / {n} marked ready · {written} / {n} with notes" },
    focusLabel: { zh: "关注点", en: "What is being checked" },
    answerLabel: { zh: "你的回答要点（仅本机）", en: "Your answer notes (local only)" },
    answerPlaceholder: { zh: "写下真实、简洁、可核实的回答要点…", en: "Write truthful, concise, verifiable key points…" },
    ready: { zh: "已准备", en: "Mark ready" },
    copied: { zh: "回答摘要已复制到剪贴板。", en: "Answer summary copied to clipboard." },
    copyFailed: { zh: "复制失败，请手动选择文本或使用导出。", en: "Copy failed; select the text manually or use export." },
    exported: { zh: "已导出问答摘要。", en: "Q&A summary exported." },
    cleared: { zh: "已清空本页回答与准备状态。", en: "Cleared answers and ready status on this page." },
    clearConfirm: { zh: "确定清空本页已填写的回答和准备勾选吗？此操作不可撤销。", en: "Clear all answer notes and ready ticks? This cannot be undone." },
    saved: { zh: "已自动保存在本浏览器。", en: "Auto-saved in this browser." },
    storageUnavailable: { zh: "浏览器本地存储不可用；内容仅在本次打开有效。", en: "Browser storage is unavailable; notes only last for this page open." },
    summaryTitle: { zh: "面谈 / 递签问答准备 — 回答摘要", en: "Interview & submission Q&A prep — answer summary" },
    summaryDestination: { zh: "目的地", en: "Destination" },
    summaryPurpose: { zh: "出行目的", en: "Purpose" },
    summaryProgress: { zh: "准备进度", en: "Preparation" },
    summaryAnswer: { zh: "回答", en: "Answer" },
    summaryNotAnswered: { zh: "未填写", en: "Not written yet" },
    summaryPrepared: { zh: "已准备", en: "Ready" },
    summaryNotPrepared: { zh: "未准备", en: "Not ready" },
    summaryStatus: { zh: "状态", en: "Status" },
    summaryNote: { zh: "仅作本地准备摘要，请以官方要求和真实情况为准。", en: "Local preparation notes only; follow official requirements and your real circumstances." },
  };

  const DESTINATIONS = [
    { id: "us", label: { zh: "美国", en: "United States" } },
    { id: "ca", label: { zh: "加拿大", en: "Canada" } },
    { id: "uk", label: { zh: "英国", en: "United Kingdom" } },
    { id: "eu", label: { zh: "欧盟申根", en: "EU Schengen" } },
    { id: "au", label: { zh: "澳大利亚", en: "Australia" } },
    { id: "nz", label: { zh: "新西兰", en: "New Zealand" } },
    { id: "jp", label: { zh: "日本", en: "Japan" } },
    { id: "kr", label: { zh: "韩国", en: "South Korea" } },
  ];
  const PURPOSES = [
    { id: "visit", label: { zh: "旅游/访问", en: "Tourism / visit" } },
    { id: "study", label: { zh: "留学", en: "Study" } },
    { id: "work", label: { zh: "工作", en: "Work" } },
    { id: "family", label: { zh: "家庭/探亲", en: "Family / visiting relatives" } },
  ];

  const q = (id, destinations, purposes, topicZh, topicEn, qZh, qEn, fZh, fEn, framework) => ({
    id,
    destinations,
    purposes,
    topic: { zh: topicZh, en: topicEn },
    question: { zh: qZh, en: qEn },
    focus: { zh: fZh, en: fEn },
    framework: framework.map(([zh, en]) => ({ zh, en })),
  });

  const ALL = ["visit", "study", "work", "family"];
  const QUESTIONS = [
    q("purpose", ["all"], ALL, "目的", "Purpose",
      "请说明这次出访的目的和主要行程。",
      "Please explain the purpose of your trip and your main itinerary.",
      "访问目的真实、具体，并与申请的签证类别一致。",
      "Your purpose is genuine, specific and matches the visa category.",
      [
        ["用 1–2 句说清目的、时间、城市和主要活动。", "Use one or two sentences for purpose, dates, cities and main activities."],
        ["与申请表、邀请函、机票/酒店及行程单保持一致。", "Keep it consistent with the application, invitation, flights/hotels and itinerary."],
        ["避免空泛回答或与签证类别不符的活动安排。", "Avoid vague answers or activities that do not match the visa category."],
      ]),
    q("funding", ["all"], ALL, "资金", "Funding",
      "谁承担这次费用？资金从哪里来？",
      "Who is paying for the trip, and where does the money come from?",
      "支付能力与资金来源可解释、可持续。",
      "Ability to pay and the source of funds are explainable and credible.",
      [
        ["说明费用承担者、与你的关系以及承担方式。", "State who pays, their relationship to you and how costs are covered."],
        ["收入、存款、流水或资助材料应能解释来源，避免无法说明的临时大额入账。", "Income, savings, statements or sponsor evidence should explain the source; avoid unexplained sudden large deposits."],
        ["与申请表、在职/在读证明和资金材料的金额与时间一致。", "Keep amounts and dates consistent with the application and employment/study/funding documents."],
      ]),
    q("ties", ["all"], ALL, "约束力", "Ties",
      "你在国内的工作、学业或家庭情况如何？为什么按期回国？",
      "What are your job, study or family ties at home, and why will you return on time?",
      "访问的临时性与回国/离境约束力。",
      "The temporary nature of the visit and ties to return or leave.",
      [
        ["用具体的职位、任职时间、学业、家庭或资产情况说明联系。", "Use specific job, tenure, study, family or asset details to explain ties."],
        ["行程应与假期、工作或学业安排匹配。", "Travel dates should fit approved leave, work or study schedules."],
        ["不要只说“我一定会回来”，准备能相互印证的材料。", "Do not just say “I will definitely return”; support it with consistent documents."],
      ]),
    q("history", ["all"], ALL, "记录", "History",
      "是否去过其他国家？有无拒签、逾期或违规记录？",
      "Have you travelled to other countries? Any refusal, overstay or breach?",
      "旅行史真实、合规，历史记录如实申报。",
      "Your travel history is genuine and compliant, and past records are disclosed truthfully.",
      [
        ["如实回答并用护照、旧签证等记录核对。", "Answer truthfully and check against your passport and old visas."],
        ["拒签或有违规记录时说明原因、后续变化，不要隐瞒。", "If there is a refusal or breach, explain the reason and what changed; do not conceal it."],
        ["与申请表、户口/居住信息和旅行记录保持一致。", "Keep it consistent with the application, residence information and travel records."],
      ]),
    q("consistency", ["all"], ALL, "一致性", "Consistency",
      "表格、材料和口头回答是否一致？",
      "Are your forms, documents and verbal answers consistent?",
      "信息一致性、材料可信度与可核实性。",
      "Consistency, credibility and verifiability of information.",
      [
        ["姓名、护照号、日期、雇主/学校、行程和费用承担要一致。", "Name, passport number, dates, employer/school, itinerary and payer should agree."],
        ["随身带好关键原件/复印件，变化或更正能解释清楚。", "Carry key originals/copies and be able to explain any changes or corrections."],
        ["不要提交模板化、无法核实或相互矛盾的材料。", "Do not submit templated, unverifiable or contradictory documents."],
      ]),
    q("invitation", ["all"], ["visit", "family", "work"], "邀请", "Invitation",
      "邀请人/接待方是谁？你们是什么关系？",
      "Who is inviting or hosting you, and what is your relationship?",
      "访问目的、关系与接待安排真实。",
      "The visit purpose, relationship and hosting arrangements are genuine.",
      [
        ["说明关系、邀请目的、停留时间、住宿和费用安排。", "Explain the relationship, purpose, length of stay, accommodation and costs."],
        ["按官方清单准备邀请人身份、住址、收入或在留/居留材料。", "Prepare inviter status, address, income or residence documents as officially listed."],
        ["商务访问说明派遣/会议关系；不得从事未经许可的工作。", "Business visits should explain dispatch/conference links and must not involve unauthorized work."],
      ]),
    q("itinerary", ["all"], ["visit", "family"], "行程", "Itinerary",
      "能具体说说你的行程安排吗？",
      "Could you describe your itinerary in more detail?",
      "行程真实可行，与停留期和假期匹配。",
      "The itinerary is genuine and feasible, matching the stay and leave.",
      [
        ["日期、城市、交通和住宿应与机票/酒店/行程单一致。", "Dates, cities, transport and accommodation should match flights/hotels/itinerary."],
        ["停留天数符合签证类别和官方规定（如申根 90/180 规则）。", "Stay length follows the visa category and official rules (e.g. Schengen 90/180)."],
        ["避免明显模板化或与实际假期冲突的行程。", "Avoid obviously templated plans or dates that conflict with your real leave."],
      ]),
    q("work_details", ["all"], ["visit", "work", "family"], "在职", "Employment",
      "你的工作、职位和收入情况如何？",
      "What is your job, position and income?",
      "职业真实、收入与支付能力可信。",
      "Your employment and income are genuine and credible.",
      [
        ["说明职位、入职时间、主要职责和收入。", "State your position, start date, main duties and income."],
        ["在职证明、流水、合同等应与回答一致。", "Employment letters, bank statements and contracts should match your answers."],
        ["企业主/自雇/自由职业准备营业执照、合同、税务等可核实材料。", "Business owners/freelancers should prepare licences, contracts and tax documents."],
      ]),
    q("study_plan", ["all"], ["study"], "学习计划", "Study plan",
      "为什么选择这个学校、专业和国家？",
      "Why did you choose this school, programme and country?",
      "真实学习意图、学习计划与背景匹配。",
      "Genuine study intent and a study plan that fits your background.",
      [
        ["说明选校/专业与学历、语言、兴趣和职业规划的关系。", "Explain how the school/programme fits your education, language, interests and career plan."],
        ["准备录取、课程信息、学费和生活费资金说明。", "Prepare admission, course details and tuition/living-cost funding evidence."],
        ["说明毕业后安排或回国计划，避免模板化陈述。", "Explain post-study plans or return plans without templated statements."],
      ]),
    q("study_funding", ["all"], ["study"], "留学资金", "Study funding",
      "学费和生活费由谁承担？资金如何准备？",
      "Who pays tuition and living costs, and how are the funds prepared?",
      "学习资金充足、来源合理。",
      "Study funding is sufficient and its source is credible.",
      [
        ["说明学费/生活费总额、承担者和资金来源。", "State total tuition/living costs, who pays and where funds come from."],
        ["资助人关系、收入、存款/账户材料应能相互印证。", "Sponsor relationship, income and savings/account documents should corroborate each other."],
        ["按官方最新要求核对资金金额、持有期和材料格式。", "Check required amounts, holding periods and formats under current official rules."],
      ]),
    q("work_plan", ["all"], ["work"], "工作安排", "Work plans",
      "你的工作/雇佣安排是什么？",
      "What is your employment or work arrangement?",
      "工作实际、资格匹配、符合工作类别条件。",
      "The work is genuine, qualifications match and category conditions are met.",
      [
        ["说明雇主、职位、合同、薪资和工作地点。", "State the employer, position, contract, salary and work location."],
        ["解释学历、经验、语言或技能与职位如何匹配。", "Explain how your education, experience, language or skills fit the role."],
        ["核对工作许可/批准文件、入境条件和家属安排。", "Check work permits/approvals, entry conditions and dependant arrangements."],
      ]),
    q("family_visit", ["all"], ["family"], "探亲", "Family visit",
      "探亲/访友的关系和邀请人情况如何？",
      "What is your relationship with the relative/friend and the inviter's situation?",
      "关系真实、访问临时、接待安排合理。",
      "The relationship is genuine, the visit is temporary and hosting plans are reasonable.",
      [
        ["说明关系、访问目的、停留时间、住宿和费用安排。", "Explain the relationship, purpose, stay, accommodation and costs."],
        ["准备关系证明、邀请人身份/居留/收入和住址等材料。", "Prepare relationship evidence and inviter status/residence/income/address documents."],
        ["与申请表和邀请函内容保持一致，不夸大或隐瞒关系。", "Keep it consistent with the application and invitation; do not exaggerate or hide the relationship."],
      ]),
    q("technical_background", ["all"], ALL, "背景", "Background",
      "你的技术或研究背景是什么？出访/学习/工作的具体内容是什么？",
      "What is your technical or research background, and what exactly will you do on this visit/study/work?",
      "背景真实、目的纯粹，回答保守如实、不夸大不隐瞒。",
      "Your background is genuine and the purpose is clear; answer conservatively and truthfully without exaggeration or concealment.",
      [
        ["用简洁事实说明工作/研究方向、项目或公司业务。", "Use concise facts about your work/research area, project or company business."],
        ["说明本次会议/学习/工作的民用、商业或学术目的与日程。", "Explain the civilian, commercial or academic purpose and agenda of the event/study/work."],
        ["准备简历、项目说明、会议日程、公司介绍等；被追问时如实回答。", "Prepare a CV, project summary, agenda and company introduction; answer follow-up questions truthfully."],
      ]),
    q("refusal", ["all"], ALL, "拒签/补件", "Refusal / requests",
      "之前有拒签、补件或行政审核吗？后来有什么变化？",
      "Have you had a refusal, document request or administrative processing? What changed since?",
      "如实理解历史记录，说明实质变化与补充证据。",
      "Understand your history truthfully and explain real changes and additional evidence.",
      [
        ["查看并理解之前的拒签信/补件通知，明确具体原因。", "Read and understand prior refusal/request notices and identify the specific reasons."],
        ["说明现在有哪些实际变化或补强的材料，不要只说“情况好了”。", "Explain actual changes or stronger evidence; do not just say “things are better now”."],
        ["行政审核/补件按官方通知配合，邀请函不能豁免审核。", "Cooperate with official administrative-processing/document requests; an invitation letter does not waive review."],
      ]),
    q("insurance_stay", ["all"], ["visit", "family", "study"], "停留保障", "Stay & insurance",
      "住宿、保险和停留时间如何安排？",
      "How are accommodation, insurance and your length of stay arranged?",
      "停留安排合规、有保障、与行程和类别匹配。",
      "Stay arrangements are compliant, protected and consistent with the itinerary/category.",
      [
        ["住宿/邀请地址与行程单、申请表和酒店/邀请函一致。", "Accommodation/invitation address should match the itinerary, application and hotel/invitation."],
        ["按目的地要求准备旅行/医疗保险（申根注意覆盖期与保额）。", "Prepare travel/medical insurance as required (for Schengen check coverage period and amount)."],
        ["停留天数不超过类别允许期限，注意申根 90/180 规则。", "Stay within the category limit and note the Schengen 90/180 rule."],
      ]),
    q("us_interview", ["us"], ALL, "美签面谈", "US interview",
      "面谈时如何简短说明赴美目的和回国计划？",
      "How will you briefly explain your purpose and return plans at the U.S. interview?",
      "1–2 分钟讲清目的、行程、费用承担与回国理由，回答真实简洁。",
      "Explain purpose, itinerary, payer and return reasons in 1–2 minutes, truthfully and concisely.",
      [
        ["先回答被问的问题，再补充必要细节，不背诵长稿。", "Answer the question asked, then add necessary detail; do not recite a long script."],
        ["与 DS-160、邀请/学校/雇主材料保持一致，问什么答什么。", "Stay consistent with DS-160 and invitation/school/employer documents; answer what is asked."],
        ["不主动扩展无关的敏感/技术细节；被问到时如实说明。", "Do not volunteer unrelated sensitive/technical details; answer truthfully if asked."],
      ]),
    q("us_214b", ["us"], ALL, "214(b)/221(g)", "214(b)/221(g)",
      "如果被拒签（214(b)）或进入行政审核（221(g)），如何理解与准备？",
      "How should you understand and prepare for a 214(b) refusal or 221(g) administrative processing?",
      "先读官方通知，再针对具体原因补强或按 221(g) 要求配合。",
      "Read the official notice first, then address the specific reason or respond to 221(g) requests.",
      [
        ["214(b) 通常关注相应类别下的资格、约束力或可信度；不要原样重复提交。", "214(b) generally concerns eligibility, ties or credibility for that category; do not resubmit unchanged."],
        ["221(g) 按通知逐项补件并保留凭证；邀请函不能豁免审核。", "Respond to 221(g) item by item and keep receipts; an invitation letter does not waive review."],
        ["审核时长不可控，结果明确前避免不可退改行程。", "Processing time is uncertain; avoid non-refundable travel before the outcome is clear."],
      ]),
    q("us_study_work", ["us"], ["study", "work"], "学生/工作身份", "Student/work status",
      "F/J/H/L 等类别的学校、项目或雇主信息能否对应？",
      "Do your F/J/H/L school, programme or employer details match?",
      "申请类别、批准/录取文件与入境身份信息一致。",
      "Category, approval/admission documents and entry status details are consistent.",
      [
        ["核对 I-20/DS-2019、SEVIS 或工作批准文件与雇主信息。", "Check I-20/DS-2019, SEVIS or work approval documents against employer details."],
        ["说明资金来源、项目/学习计划或职位内容。", "Explain funding, programme/study plan or job duties."],
        ["入境时携带关键文件并遵守身份维持、延期或转换规则。", "Carry key documents at entry and follow status maintenance, extension or change rules."],
      ]),
    q("ca_ircc", ["ca"], ALL, "IRCC 要点", "IRCC focus",
      "加拿大申请中，访问目的、资金和约束力如何说明？",
      "How will you explain purpose, funds and ties in a Canadian application?",
      "目的真实、资金可承担、访问临时并遵守许可条件。",
      "Purpose is genuine, funds are sufficient, the visit is temporary and permit conditions are respected.",
      [
        ["访客说明访问临时性、行程和与母国的联系。", "Visitors explain the temporary visit, itinerary and ties to home."],
        ["学习/工作核对录取/许可、资金、生物信息/体检等要求。", "Study/work applicants check admission/permits, funds, biometrics/medical requirements."],
        ["如实回答 IRCC 补件/消息，补件逐项对应。", "Respond to IRCC requests truthfully and item by item."],
      ]),
    q("uk_credibility", ["uk"], ALL, "英国要点", "UK focus",
      "英国申请中，资金和访问目的如何解释才能可信？",
      "How can you explain funds and purpose credibly in a UK application?",
      "材料真实一致、资金可解释、符合所选路径规则。",
      "Documents are truthful and consistent, funds are explainable and the route rules are met.",
      [
        ["说明资金账户、持有期和收入来源，避免无法解释的入账。", "Explain accounts, holding periods and income sources; avoid unexplained deposits."],
        ["访问/学习/工作目的与行程、录取、雇主或邀请材料一致。", "Align visit/study/work purpose with itinerary, admission, employer or invitation."],
        ["如被要求面试/补件，按 UKVI 通知逐项完成并保留凭证。", "Complete any interview/document request as UKVI instructs and keep evidence."],
      ]),
    q("eu_main_destination", ["eu"], ALL, "申根要点", "Schengen focus",
      "申根行程、主要目的地和保险如何安排？",
      "How are your Schengen itinerary, main destination and insurance arranged?",
      "主要目的地/领区正确、90/180 规则合规、保险与行程完整。",
      "The main destination/district is correct, the 90/180 rule is respected and insurance/itinerary are complete.",
      [
        ["向停留最久国家申请；天数相当则向首次入境国申请。", "Apply to the longest-stay country; if equal, the first entry country."],
        ["核对 90/180 规则和过往记录，行程与住宿/交通一致。", "Check the 90/180 rule and prior travel; align itinerary with accommodation/transport."],
        ["保险覆盖停留期和地区；探亲/商务按目的准备邀请/关系/派遣材料。", "Insurance covers the stay/area; prepare invitation/relationship/dispatch documents by purpose."],
      ]),
    q("au_genuine", ["au"], ALL, "澳洲要点", "Australia focus",
      "澳大利亚申请中，访问/学习目的和真实学生要求如何说明？",
      "How will you explain your visit/study purpose and Genuine Student requirement for Australia?",
      "目的真实、资金可承担、符合子类条件和真实学生要求。",
      "Purpose is genuine, funds are sufficient and subclass/Genuine Student requirements are met.",
      [
        ["访客说明临时访问和回国联系；学习说明选校/专业与学习计划。", "Visitors explain temporary visit and return ties; students explain institution/course choice and study plan."],
        ["准备学费/生活费资金和资助人材料，按官方最新要求核对。", "Prepare tuition/living funds and sponsor evidence under current official requirements."],
        ["工作类别核对雇主/提名/技能；遵守签证工作与学习条件。", "Work streams check employer/nomination/skills; follow work/study conditions."],
      ]),
    q("nz_inz", ["nz"], ALL, "新西兰要点", "New Zealand focus",
      "新西兰申请中，访问/学习目的与资金如何说明？",
      "How will you explain your visit/study purpose and funds for New Zealand?",
      "目的真实、资金与返程安排充分、符合健康品行和签证条件。",
      "Purpose is genuine, funds and return arrangements are sufficient, and health/character/conditions are met.",
      [
        ["说明访问/学习/工作计划与行程、录取或雇主材料一致。", "Align visit/study/work plans with itinerary, admission or employer documents."],
        ["准备资金/担保/返程安排，按官方要求核对资金形式与周期。", "Prepare funds/sponsor/return arrangements and check official fund form/period."],
        ["按要求完成生物信息、体检或无犯罪等，并遵守签证条件。", "Complete biometrics, medicals or police certificates as required and follow conditions."],
      ]),
    q("jp_documents", ["jp"], ALL, "日本要点", "Japan focus",
      "日本行程、保证人/邀请人和经费如何准备？",
      "How are your Japan itinerary, guarantor/inviter and funding prepared?",
      "行程真实、身份/经费清楚，长期签证核对 COE。",
      "Itinerary is genuine, status/funding are clear and long-stay applications check the COE.",
      [
        ["逐日行程、住宿和机票与假期/申请天数一致。", "Day-by-day itinerary, accommodation and flights should match leave/dates."],
        ["探亲/商务按官方清单准备关系、邀请、派遣和经费材料。", "Family/business visits prepare relationship, invitation, dispatch and funding documents as officially listed."],
        ["留学/工作核对 COE、学校/雇主信息和经费来源。", "Study/work check COE, school/employer details and funding sources."],
      ]),
    q("kr_purpose", ["kr"], ALL, "韩国要点", "South Korea focus",
      "韩国访问/留学/工作目的和资金如何准备？",
      "How will you prepare your purpose and funds for a Korean visa?",
      "目的真实、材料真实齐全、资金与在职/在读情况一致。",
      "Purpose is genuine, documents are complete and truthful, and funds match employment/study status.",
      [
        ["旅游/商务/探亲按目的准备行程、邀请或派遣材料。", "Tourism/business/family visits prepare itinerary, invitation or dispatch documents by purpose."],
        ["留学/工作核对录取、在学/雇佣和邀请/许可材料。", "Study/work check admission, enrolment/employment and invitation/permit documents."],
        ["资金、在职/在读和申请表信息一致，避免模板化材料。", "Keep funds, employment/study and application consistent; avoid templated documents."],
      ]),
  ];

  const destSelect = document.getElementById("interview-destination");
  const purposeSelect = document.getElementById("interview-purpose");
  const questionsEl = document.getElementById("questions");
  const countEl = document.getElementById("question-count");
  const progressEl = document.getElementById("interview-progress");
  const statusEl = document.getElementById("interview-status");
  const printSummaryEl = document.getElementById("print-summary");
  const langButton = document.getElementById("lang");
  const disclaimerEl = document.getElementById("disclaimer");

  const node = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };
  const L = (key) => (LABEL[key] ? LABEL[key][lang] : key);
  const pick = (obj) => (obj ? (obj[lang] || obj.zh || obj.en || "") : "");

  function defaultData() {
    return { dest: "us", purpose: "visit", answers: {}, checked: {} };
  }

  function readData() {
    const base = defaultData();
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      if (!raw || typeof raw !== "object") return base;
      if (DESTINATIONS.some((d) => d.id === raw.dest)) base.dest = raw.dest;
      if (PURPOSES.some((p) => p.id === raw.purpose)) base.purpose = raw.purpose;
      if (raw.answers && typeof raw.answers === "object") {
        for (const [id, value] of Object.entries(raw.answers)) {
          if (typeof value === "string" && QUESTIONS.some((item) => item.id === id)) base.answers[id] = value;
        }
      }
      if (raw.checked && typeof raw.checked === "object") {
        for (const [id, value] of Object.entries(raw.checked)) {
          if (value === true && QUESTIONS.some((item) => item.id === id)) base.checked[id] = true;
        }
      }
    } catch {
      // Ignore malformed local data.
    }
    return base;
  }

  const state = { data: readData(), statusTimer: 0 };

  function writeData() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
      return true;
    } catch {
      return false;
    }
  }

  function setStatus(text, autoClear) {
    if (!statusEl) return;
    statusEl.textContent = text || "";
    clearTimeout(state.statusTimer);
    if (autoClear && text) {
      state.statusTimer = setTimeout(() => {
        if (statusEl) statusEl.textContent = "";
      }, 4500);
    }
  }

  function applyStatic() {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    for (const el of document.querySelectorAll("[data-zh]")) {
      el.textContent = lang === "zh" ? (el.dataset.zh || "") : (el.dataset.en || "");
    }
    if (disclaimerEl) disclaimerEl.textContent = L("disclaimer");
    langButton.textContent = lang === "zh" ? "EN" : "中文";
    langButton.setAttribute("aria-label", lang === "zh" ? "Switch to English" : "切换到中文");
  }

  function populateSelects() {
    if (destSelect) {
      destSelect.textContent = "";
      for (const dest of DESTINATIONS) destSelect.append(new Option(pick(dest.label), dest.id));
      destSelect.value = state.data.dest;
    }
    if (purposeSelect) {
      purposeSelect.textContent = "";
      for (const purpose of PURPOSES) purposeSelect.append(new Option(pick(purpose.label), purpose.id));
      purposeSelect.value = state.data.purpose;
    }
  }

  function filteredQuestions() {
    return QUESTIONS.filter((item) => (
      (item.destinations.includes("all") || item.destinations.includes(state.data.dest))
      && (item.purposes.includes("all") || item.purposes.includes(state.data.purpose))
    ));
  }

  function updateProgress() {
    const list = filteredQuestions();
    const checked = list.filter((item) => state.data.checked[item.id]).length;
    const written = list.filter((item) => (state.data.answers[item.id] || "").trim()).length;
    const text = L("progress").replace("{checked}", checked).replace("{written}", written).replace(/\{n\}/g, list.length);
    if (progressEl) progressEl.textContent = text;
    if (countEl) countEl.textContent = L("count").replace("{n}", list.length);
    if (printSummaryEl) printSummaryEl.textContent = buildSummaryText("txt");
  }

  function answerInput(item, card) {
    const wrap = node("div", "q-answer");
    const label = node("label", "", L("answerLabel"));
    const id = `answer-${item.id}`;
    label.htmlFor = id;
    const textarea = document.createElement("textarea");
    textarea.id = id;
    textarea.value = state.data.answers[item.id] || "";
    textarea.placeholder = L("answerPlaceholder");
    textarea.addEventListener("input", () => {
      state.data.answers[item.id] = textarea.value;
      const saved = writeData();
      if (!saved) setStatus(L("storageUnavailable"), false);
      updateProgress();
    });
    wrap.append(label, textarea);
    const checkLabel = node("label", "q-check");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = `ready-${item.id}`;
    checkbox.checked = Boolean(state.data.checked[item.id]);
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) state.data.checked[item.id] = true;
      else delete state.data.checked[item.id];
      card.classList.toggle("checked", checkbox.checked);
      writeData();
      updateProgress();
    });
    checkLabel.append(checkbox, node("span", "", L("ready")));
    wrap.append(checkLabel);
    return wrap;
  }

  function renderQuestions() {
    if (!questionsEl) return;
    questionsEl.textContent = "";
    const list = filteredQuestions();
    updateProgress();
    if (!list.length) {
      questionsEl.append(node("p", "q-empty", L("empty")));
      return;
    }
    for (const item of list) {
      const card = node("article", state.data.checked[item.id] ? "q-card checked" : "q-card");
      card.dataset.qid = item.id;
      const top = node("div", "q-top");
      top.append(node("h3", "q-title", pick(item.question)), node("span", "q-tag", pick(item.topic)));
      const focus = node("p", "q-focus");
      focus.append(node("b", "", `${L("focusLabel")}：`), document.createTextNode(pick(item.focus)));
      const framework = node("ul", "q-framework");
      for (const point of item.framework) framework.append(node("li", "", pick(point)));
      card.append(top, focus, framework, answerInput(item, card));
      questionsEl.append(card);
    }
  }

  function buildSummaryText(style) {
    const dest = DESTINATIONS.find((d) => d.id === state.data.dest);
    const purpose = PURPOSES.find((p) => p.id === state.data.purpose);
    const list = filteredQuestions();
    const lines = [];
    if (style === "md") {
      lines.push(`# ${L("summaryTitle")}`, "", `- **${L("summaryDestination")}**: ${dest ? pick(dest.label) : state.data.dest}`, `- **${L("summaryPurpose")}**: ${purpose ? pick(purpose.label) : state.data.purpose}`, "");
    } else {
      lines.push(L("summaryTitle"), `${L("summaryDestination")}: ${dest ? pick(dest.label) : state.data.dest}`, `${L("summaryPurpose")}: ${purpose ? pick(purpose.label) : state.data.purpose}`, "");
    }
    for (const item of list) {
      const answer = (state.data.answers[item.id] || "").trim();
      const ready = state.data.checked[item.id] ? L("summaryPrepared") : L("summaryNotPrepared");
      if (style === "md") {
        lines.push(`## ${pick(item.question)}`, `- ${L("focusLabel")}: ${pick(item.focus)}`, `- ${L("summaryStatus")}: ${ready}`, `- ${L("summaryAnswer")}: ${answer || L("summaryNotAnswered")}`, "");
      } else {
        lines.push(`Q: ${pick(item.question)}`, `${L("focusLabel")}: ${pick(item.focus)}`, `${L("summaryStatus")}: ${ready}`, `${L("summaryAnswer")}: ${answer || L("summaryNotAnswered")}`, "");
      }
    }
    lines.push(L("summaryNote"));
    return lines.join("\n");
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.append(ta);
    ta.focus();
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }

  function copyText(text) {
    const done = () => setStatus(L("copied"), true);
    const fail = () => setStatus(L("copyFailed"), true);
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(done).catch(() => {
        if (fallbackCopy(text)) done();
        else fail();
      });
    } else if (fallbackCopy(text)) done();
    else fail();
  }

  function downloadFile(filename, text, mime) {
    const blob = new Blob([text], { type: mime });
    if (window.TWIFAShare) { window.TWIFAShare.saveBlob(filename, blob); return; }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportSummary(style) {
    if (style === "md") downloadFile("interview-prep-summary.md", `${buildSummaryText("md")}\n`, "text/markdown;charset=utf-8");
    else downloadFile("interview-prep-summary.txt", `${buildSummaryText("txt")}\n`, "text/plain;charset=utf-8");
    setStatus(L("exported"), true);
  }

  function clearAnswers() {
    if (!window.confirm(L("clearConfirm"))) return;
    state.data.answers = {};
    state.data.checked = {};
    writeData();
    renderQuestions();
    setStatus(L("cleared"), true);
  }

  function setLang(next) {
    lang = next === "en" ? "en" : "zh";
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Ignore storage errors.
    }
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url.toString().replace(location.origin, ""));
    applyStatic();
    populateSelects();
    renderQuestions();
  }

  if (destSelect) {
    destSelect.addEventListener("change", () => {
      state.data.dest = destSelect.value;
      writeData();
      renderQuestions();
    });
  }
  if (purposeSelect) {
    purposeSelect.addEventListener("change", () => {
      state.data.purpose = purposeSelect.value;
      writeData();
      renderQuestions();
    });
  }
  langButton.addEventListener("click", () => setLang(lang === "zh" ? "en" : "zh"));
  const copyBtn = document.getElementById("interview-copy");
  const exportTxtBtn = document.getElementById("interview-export-txt");
  const exportMdBtn = document.getElementById("interview-export-md");
  const printBtn = document.getElementById("interview-print");
  const clearBtn = document.getElementById("interview-clear");
  if (copyBtn) copyBtn.addEventListener("click", () => copyText(buildSummaryText("txt")));
  if (exportTxtBtn) exportTxtBtn.addEventListener("click", () => exportSummary("txt"));
  if (exportMdBtn) exportMdBtn.addEventListener("click", () => exportSummary("md"));
  if (printBtn) printBtn.addEventListener("click", () => window.print());
  if (clearBtn) clearBtn.addEventListener("click", clearAnswers);

  applyStatic();
  populateSelects();
  renderQuestions();
})();
