// The 10 presentation slides. Edit text here; the Presentation page reads this file.
// `notes` = what to SAY on that slide (Speaker Notes, shown with the N key).

export interface Slide {
  eyebrow: string;
  title: string;
  body: string[];
  code?: string;
  notes: string;
  visual?: "tree" | "steps" | "none";
}

export const slides: Slide[] = [
  {
    eyebrow: "Lesson 01",
    title: "Welcome to DOM Masterclass",
    body: ["DOM = Document Object Model", "كيفاش JavaScript كيتحكم فالصفحة"],
    notes: "مرحبا بيكم. اليوم غادي نشرح DOM، وهو من أهم المفاهيم فـ web development. العرض غادي يدوم 12-15 دقيقة.",
    visual: "none",
  },
  {
    eyebrow: "Definition",
    title: "What is DOM?",
    body: [
      "DOM هو تمثيل (representation) لصفحة HTML على شكل objects.",
      "HTML = البنية (structure) ديال الملف.",
      "DOM = النسخة الحية (live copy) فالذاكرة.",
      "JavaScript كيقدر يقرا ويبدل فـ DOM.",
    ],
    code: 'document.querySelector("p").textContent = "Hi!";',
    notes: "الـ DOM نسخة من الصفحة فالذاكرة. HTML وحدو ما كيتبدلش، ولكن الـ DOM كيتبدل. هادي هي الفكرة الأساسية.",
  },
  {
    eyebrow: "How it works",
    title: "How the Browser Builds the DOM",
    body: ["1. Download: تحميل ملف HTML", "2. Parse: تحليل الكود", "3. Nodes: كل عنصر = node", "4. Render: عرض الصفحة"],
    notes: "المتصفح كيقرا HTML من فوق لتحت، كيصنع nodes، وكيعرض الصفحة. ملي تحط script فالأول، ممكن العناصر ما تكونش موجودة بعد.",
    visual: "steps",
  },
  {
    eyebrow: "Structure",
    title: "The DOM Tree",
    body: ["كل عنصر عندو parent و children و siblings.", "الجذر (root) هو document."],
    notes: "الـ DOM كيتشبه شجرة عائلية. جرب الشجرة التفاعلية تحت، وكليك على أي node.",
    visual: "tree",
  },
  {
    eyebrow: "Selecting",
    title: "Selecting Elements",
    body: ["getElementById: بالـ id (فريد)", "querySelector: أول عنصر كيطابق selector", "querySelectorAll: كل العناصر"],
    code: 'const title = document.querySelector("#title");\nconst cards = document.querySelectorAll(".card");',
    notes: "باش تتحكم فعنصر، خاصك تختارو الأول. وملاحظة مهمة: querySelector كيرجع null إلا ما لقاش العنصر.",
  },
  {
    eyebrow: "Modifying",
    title: "Modifying Elements",
    body: ["textContent: تبديل النص (آمن)", "classList: إضافة وحذف الكلاسات", "createElement + appendChild: إضافة", "remove(): حذف"],
    code: 'const p = document.createElement("p");\np.textContent = "New element";\ndocument.body.appendChild(p);',
    notes: "textContent أحسن من innerHTML ملي يكون فيه input من المستخدم، حيت innerHTML ممكن يدخل كود خبيث.",
  },
  {
    eyebrow: "Events",
    title: "DOM Events",
    body: ["click، keydown، submit", "addEventListener(type, callback)", "Bubbling: الحدث كيطلع من child لـ parent"],
    code: 'const btn = document.querySelector("#btn");\nbtn.addEventListener("click", () => {\n  document.body.style.background = "#8B5CF6";\n});',
    notes: "الحدث هو أي شي كيوقع فالصفحة. addEventListener كيسمع ليه، والـ callback هي الكود اللي كيتنفذ.",
  },
  {
    eyebrow: "Live Project",
    title: "Practical Project: Task List",
    body: ["زيد مهمة", "كمّل المهمة (classList.toggle)", "احذف المهمة (remove)", "كل هادشي بـ DOM وevents"],
    notes: "هادا مشروع حقيقي. فـ صفحة Tasks كتلقى نفس الفكرة، ولكن مرتبطة بـ database ديالنا.",
  },
  {
    eyebrow: "Best practices",
    title: "Best Practices & Common Mistakes",
    body: [
      "✔ استعمل textContent ملي تكتب نص",
      "✔ استعمل classList بدل inline style",
      "✘ innerHTML مع input ديال المستخدم = خطر (XSS)",
      "✘ نسيان أن querySelector كيرجع null",
      "✘ الخلط بين # (id) و . (class)",
    ],
    notes: "هادي هي أهم الأخطاء اللي كيدير الطلبة. خليوني نعاود على الخلاصة فالسلايد الجاي.",
  },
  {
    eyebrow: "Conclusion",
    title: "Conclusion & Q&A",
    body: ["Select → Modify → Listen", "DOM = live interface بين HTML وJavaScript"],
    notes: "شكرا على الانتباه. دابا أنا مستعد نجاوب على الأسئلة ديالكم.",
    visual: "none",
  },
];
