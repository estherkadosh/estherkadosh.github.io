/*
 * Single source of truth for all site text, in both languages.
 * Edit here; index.html only holds empty slots that main.js fills.
 * Sources: the two design screenshots, the CV (12.2026) and the three repo READMEs.
 */
window.SITE_LINKS = {
  email: "esther.kadosh@mail.huji.ac.il",
  github: "https://github.com/estherkadosh",
  linkedin: "https://www.linkedin.com/in/esther-kadosh-942377199",
};

window.SITE_CONTENT = {
  en: {
    meta: {
      title: "Esther Kadosh · AI Engineer & Instructor",
      description:
        "Esther Kadosh builds LLM, RAG and multi-agent systems in Python, and teaches the developers who build them next.",
    },
    ui: {
      skip: "Skip to content",
      topLabel: "Engineer & Instructor",
      langGroup: "Language",
      photoAlt: "Esther Kadosh",
      repoLink: "GitHub repo",
      newTab: "(opens in a new tab)",
    },
    hero: {
      label: "AI Engineer · LLM Systems · Instructor",
      name: "Esther Kadosh",
      tagline1: "I build LLM, RAG and multi-agent systems in Python,",
      tagline2: "and I teach the people who build them next.",
      roles: [
        { role: "Instructor, AI Developers Program", org: "Hebrew University Hi-Tech Academy" },
        { role: "Data Scientist, Internal Audit", org: "Bank Leumi" },
      ],
    },
    about: {
      heading: "About",
      paragraphs: [
        "I work where AI systems meet real data. At Bank Leumi I use Python and NLP for large-scale data and text analysis, in the Internal Audit division.",
        "Teaching runs alongside the engineering. In the Hebrew University’s AI Developers Program I deliver the sessions and write the hands-on exercises students build in class: task specs, Hebrew evaluation corpora and gold labels, starter code, and the Claude Code build rules and prompts.",
      ],
      degrees:
        "M.Sc. in Medical Sciences and an MBA in Data Science for Business, both from the Hebrew University. A decade of research and data work before that, from gene therapy labs to the Ministry of Finance.",
    },
    teaching: {
      heading: "Teaching",
      items: [
        {
          title: "Instructor, AI Developers Program",
          org: "Hebrew University Hi-Tech Academy",
          dates: "2025 to present",
          text: "I deliver the sessions in a program that trains working developers to build with language models, and I write the exercises they build in class, from a single lesson to a project that ships.",
          tags: [
            "Generative AI", "Prompt engineering", "LLMs", "Python with Claude Code", "SQL integration",
            "Feature engineering", "Machine learning", "LangChain", "CrewAI", "AutoGen", "RAG architecture",
            "Embeddings and vector stores", "NLP pipelines", "Computer vision (YOLOv8, vision transformers)",
            "Agent engineering", "Deployment to production",
          ],
        },
        {
          title: "Python Instructor, Data Science Department",
          org: "The Hebrew University",
          dates: "2024 to present",
          text: "Python programming courses for data science students: fundamentals, machine learning algorithms, LLMs and prompt engineering, agent development, computer vision, statistics and data visualization.",
          tags: ["pandas", "scikit-learn", "matplotlib", "PyTorch", "TensorFlow", "LangChain", "CrewAI"],
        },
        {
          title: "Lecturer, Data Science Applications",
          org: "Ono Academic College",
          dates: "Summer 2026",
          text: "Designed and delivered a graduate course for MBA students in the Information Systems and Data Science track: CRISP-DM, data preparation, supervised and unsupervised learning, model evaluation, and text mining with Orange. Three academic credits.",
          tags: ["MBA course", "3 credits", "CRISP-DM", "Orange Data Mining"],
        },
      ],
    },
    projects: {
      heading: "Projects",
      intro: "Three projects I designed for the courses I teach, each built end to end and documented in its own repository.",
      items: [
        {
          name: "llm-rerank-eval",
          url: "https://github.com/estherkadosh/llm-rerank-eval",
          text: "Two-stage retrieval over Hebrew support tickets. BM25 pulls the candidates, an LLM reranks them, and the pipeline is scored on Recall@5 and MRR@5 against a hand-labelled gold set.",
          tags: ["Python", "BM25", "LLM reranking", "Evaluation", "Streamlit"],
        },
        {
          name: "cv-search-rag",
          url: "https://github.com/estherkadosh/cv-search-rag",
          text: "RAG over PDF CVs with LangChain, Chroma and MMR retrieval. Answers name the candidate and cite numbered sources down to the page, or say plainly that the CVs don’t contain the answer.",
          tags: ["Python", "LangChain", "Chroma", "MiniLM embeddings", "MMR"],
        },
        {
          name: "news-desk-agents",
          url: "https://github.com/estherkadosh/news-desk-agents",
          text: "A news desk run by four CrewAI agents with a bounded editor revision loop: each draft is reviewed and revised for up to two rounds before a right-to-left Hebrew page is published.",
          tags: ["Python", "CrewAI", "Multi-agent orchestration", "Pydantic", "Google News RSS"],
        },
      ],
    },
    skills: {
      heading: "Skills",
      rows: [
        { label: "Languages", values: ["Python (advanced)", "SQL", "R"] },
        {
          label: "AI and ML",
          values: [
            "PyTorch", "TensorFlow", "scikit-learn", "Transformers", "LangChain", "CrewAI", "AutoGen", "RAG",
            "embeddings and vector stores", "BM25 and reranking", "NLP (AlephBERT)", "computer vision (YOLOv8, ViT)",
          ],
        },
        { label: "Engineering", values: ["Git and GitHub", "Streamlit", "Railway", "Supabase", "Claude Code", "GitHub Copilot"] },
        { label: "Data", values: ["pandas", "NumPy", "econometric and time-series modelling", "statistical analysis", "visualization"] },
        { label: "Spoken", values: ["Hebrew (native)", "English (fluent)", "German (basic)"] },
      ],
    },
    contact: {
      heading: "Contact",
      intro: "Happy to talk about AI engineering roles, teaching, or a course you want built.",
    },
    footer: { name: "Esther Kadosh" },
  },

  he: {
    meta: {
      title: "אסתר קדוש · מהנדסת AI ומרצה",
      description: "אסתר קדוש בונה מערכות LLM, RAG ומערכות מרובות סוכנים ב-Python, ומלמדת את המפתחים שיבנו אותן אחריה.",
    },
    ui: {
      skip: "דילוג לתוכן",
      topLabel: "מהנדסת ומרצה",
      langGroup: "שפה",
      photoAlt: "Esther Kadosh",
      repoLink: "הקוד ב-GitHub",
      newTab: "(נפתח בלשונית חדשה)",
    },
    hero: {
      label: "מהנדסת AI · מערכות LLM · מרצה",
      name: "אסתר קדוש",
      tagline1: "אני בונה מערכות LLM, RAG ומערכות מרובות סוכנים ב-Python,",
      tagline2: "ומלמדת את מי שיבנו אותן אחריי.",
      roles: [
        // TODO: confirm the official Hebrew name of the Hebrew University Hi-Tech Academy.
        { role: "מרצה, תוכנית מפתחי AI", org: "האקדמיה להייטק של האוניברסיטה העברית" },
        { role: "מדענית נתונים, ביקורת פנימית", org: "בנק לאומי" },
      ],
    },
    about: {
      heading: "אודות",
      paragraphs: [
        "אני עובדת בנקודה שבה מערכות AI פוגשות נתונים אמיתיים. בחטיבת הביקורת הפנימית של בנק לאומי אני עובדת עם Python ו-NLP על ניתוח נתונים וטקסטים בהיקף גדול.",
        "ההוראה הולכת יד ביד עם ההנדסה. בתוכנית מפתחי ה-AI של האוניברסיטה העברית אני מעבירה את המפגשים וכותבת את התרגילים המעשיים שהסטודנטים בונים בכיתה: הגדרות משימה, קורפוסים בעברית עם תיוגי זהב להערכה, קוד התחלתי, וכללי הבנייה והפרומפטים ל-Claude Code.",
      ],
      degrees:
        "M.Sc. במדעי הרפואה ו-MBA במדעי הנתונים לעסקים, שניהם מהאוניברסיטה העברית. לפני כן, עשור של מחקר ועבודה עם נתונים, ממעבדות לריפוי גנטי ועד משרד האוצר.",
    },
    teaching: {
      heading: "הוראה",
      items: [
        {
          title: "מרצה, תוכנית מפתחי AI",
          org: "האקדמיה להייטק של האוניברסיטה העברית",
          dates: "2025 עד היום",
          text: "אני מעבירה את המפגשים בתוכנית שמכשירה מפתחים ותיקים לבנות עם מודלי שפה, וכותבת את התרגילים שהם בונים בכיתה, משיעור בודד ועד פרויקט שעולה לאוויר.",
          tags: [
            "Generative AI", "הנדסת פרומפטים", "LLMs", "Python עם Claude Code", "שילוב SQL",
            "הנדסת פיצ'רים", "למידת מכונה", "LangChain", "CrewAI", "AutoGen", "ארכיטקטורת RAG",
            "Embeddings ומאגרי וקטורים", "צינורות NLP", "ראייה ממוחשבת (YOLOv8, vision transformers)",
            "הנדסת סוכנים", "העלאה לפרודקשן",
          ],
        },
        {
          title: "מדריכת Python, המחלקה למדעי הנתונים",
          org: "האוניברסיטה העברית",
          dates: "2024 עד היום",
          text: "קורסי תכנות ב-Python לסטודנטים למדעי הנתונים: יסודות, אלגוריתמים של למידת מכונה, LLMs והנדסת פרומפטים, פיתוח סוכנים, ראייה ממוחשבת, סטטיסטיקה וויזואליזציה של נתונים.",
          tags: ["pandas", "scikit-learn", "matplotlib", "PyTorch", "TensorFlow", "LangChain", "CrewAI"],
        },
        {
          title: "מרצה, יישומי מדעי הנתונים",
          org: "הקריה האקדמית אונו",
          dates: "קיץ 2026",
          text: "תכננתי והעברתי קורס לתואר שני לסטודנטים ב-MBA, במסלול מערכות מידע ומדעי הנתונים: CRISP-DM, הכנת נתונים, למידה מונחית ולא מונחית, הערכת מודלים וכריית טקסט עם Orange. שלוש נקודות זכות.",
          tags: ["קורס MBA", "3 נקודות זכות", "CRISP-DM", "Orange Data Mining"],
        },
      ],
    },
    projects: {
      heading: "פרויקטים",
      intro: "שלושה פרויקטים שתכננתי לקורסים שאני מלמדת. כל אחד בנוי מקצה לקצה ומתועד במאגר משלו.",
      items: [
        {
          name: "llm-rerank-eval",
          url: "https://github.com/estherkadosh/llm-rerank-eval",
          text: "אחזור דו-שלבי על פניות שירות לקוחות בעברית: BM25 שולף את המועמדים, LLM מדרג אותם מחדש, והצינור נמדד ב-Recall@5 וב-MRR@5 מול סט זהב שתויג ידנית.",
          tags: ["Python", "BM25", "LLM reranking", "הערכה", "Streamlit"],
        },
        {
          name: "cv-search-rag",
          url: "https://github.com/estherkadosh/cv-search-rag",
          text: "RAG על קורות חיים בקובצי PDF עם LangChain, Chroma ואחזור MMR. כל תשובה מציינת את שם המועמד ומפנה למקור ממוספר ולעמוד, או אומרת במפורש שהמידע לא מופיע במסמכים.",
          tags: ["Python", "LangChain", "Chroma", "MiniLM embeddings", "MMR"],
        },
        {
          name: "news-desk-agents",
          url: "https://github.com/estherkadosh/news-desk-agents",
          text: "דסק חדשות שמפעילים ארבעה סוכני CrewAI, עם לולאת עריכה תחומה: כל טיוטה נבדקת ומתוקנת עד שני סבבים, ורק אז מתפרסם עמוד חדשות בעברית מימין לשמאל.",
          tags: ["Python", "CrewAI", "תזמור מרובה סוכנים", "Pydantic", "Google News RSS"],
        },
      ],
    },
    skills: {
      heading: "כלים ושפות",
      rows: [
        { label: "שפות תכנות", values: ["Python (מתקדם)", "SQL", "R"] },
        {
          label: "AI ולמידת מכונה",
          values: [
            "PyTorch", "TensorFlow", "scikit-learn", "Transformers", "LangChain", "CrewAI", "AutoGen", "RAG",
            "Embeddings ומאגרי וקטורים", "BM25 ו-reranking", "NLP (AlephBERT)", "ראייה ממוחשבת (YOLOv8, ViT)",
          ],
        },
        { label: "הנדסה", values: ["Git ו-GitHub", "Streamlit", "Railway", "Supabase", "Claude Code", "GitHub Copilot"] },
        { label: "נתונים", values: ["pandas", "NumPy", "מודלים אקונומטריים וסדרות עתיות", "ניתוח סטטיסטי", "ויזואליזציה"] },
        { label: "שפות", values: ["עברית (שפת אם)", "אנגלית (שוטפת)", "גרמנית (בסיסית)"] },
      ],
    },
    contact: {
      heading: "יצירת קשר",
      intro: "אשמח לדבר על תפקידים בהנדסת AI, על הוראה, או על קורס שתרצו לבנות.",
    },
    footer: { name: "אסתר קדוש" },
  },
};
