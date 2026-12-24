import type {
  Fact,
  Experience,
  Project,
  SkillDomain,
  Education,
  Certificate,
  TreeNode,
  JumpGroup,
  AccentKey,
  Photo,
} from "./types";
import { GENERATED_PHOTOS } from "./photos.generated";

/* ────────────────────────────────────────────────────────────────────────
   CONTENT — single source of truth, drawn from the résumé. Every visible
   string lives here so the UI never has to be touched.
   ──────────────────────────────────────────────────────────────────────── */

/** Résumé file in /public — served at site root, downloadable everywhere. */
export const RESUME_URL = "/Prajwal_Tidke_Resume_DE.pdf";

/** Public address of the site. Used for the canonical link, share image and sitemap. */
export const SITE_URL = "https://www.prajwaltidke.me";

export const profile = {
  name: "Prajwal Tidke",
  title: "Data Engineer & AI Engineer",
  focus: "Databricks · AI/ML · RAG · AWS/Azure",
  location: "Sunnyvale, CA",
  openToWork: true,
  statusOpen: "Open to data / AI engineering roles",
  statusClosed: "Currently heads-down",
  email: "ptidke9@gmail.com",
  github: "github.com/pTidke",
  linkedin: "linkedin.com/in/ptidke9",
};

/* ── README / about.md card content ────────────────────────────────────── */
export const readme = {
  name: "Prajwal Tidke",
  tagline:
    "I build the ingestion, transformation, and retrieval layers that production AI runs on.",
  summary: [
    "Data/AI Engineer with 5+ years building high-scale batch and streaming pipelines — multi-terabyte daily volumes across manufacturing, finance, and healthcare. I optimize lakehouse architectures on AWS, Databricks, and Snowflake.",
    "At SDSU's LINC Lab I built the ingestion, retrieval, and evaluation layers behind KALM (MyTrailer), a clinical mental-health companion. Now I maintain RAGnaroq, an open-source package that turns documents into checked, cited chunks for retrieval, and I'm building Allyvation, a research platform for Indian equities.",
  ],
  glance: [
    ["role", "Data Engineer & AI Engineer"],
    ["focus", "Databricks · AI/ML · RAG · AWS/Azure"],
    ["based", "Sunnyvale, CA"],
    ["now", "RAGnaroq · Allyvation"],
    ["status", "open to data / AI engineering roles"],
  ] as [string, string][],
  stack: [
    "Python", "PySpark", "Spark", "Kafka", "Airflow", "dbt", "Databricks",
    "Snowflake", "Delta Lake", "Apache Iceberg", "DuckDB", "AWS",
    "Azure OpenAI", "LangChain", "ChromaDB", "RAG",
  ],
  links: [
    { icon: "@", label: profile.email, href: `mailto:${profile.email}` },
    { icon: "in", label: "linkedin", href: `https://${profile.linkedin}` },
    { icon: "gh", label: "github", href: `https://${profile.github}` },
  ],
};

export const accentColor: Record<AccentKey, string> = {
  blue: "#5b9dff",
  teal: "#2dd4bf",
  amber: "#fbbf24",
  green: "#4ade80",
  violet: "#a78bfa",
};

/** macOS window traffic-lights — universal signal, never themed. */
export const WINDOW_LIGHTS = ["#ff5f57", "#febc2e", "#28c840"] as const;

/* ── EXPERIENCE ────────────────────────────────────────────────────────── */
export const EXPERIENCE: Experience[] = [
  {
    role: "Graduate AI Data Engineer",
    company: "SDSU · LINC Lab",
    file: "sdsu_linc_lab.sql",
    span: "Feb 2025 — May 2026",
    body: "Built the production data backbone behind KALM (MyTrailer), a clinical mental-health companion. Owned an ingestion pipeline parsing 1.5K+ multi-format clinical documents into ChromaDB via Google LangExtract — removing 15 hrs/week of manual annotation. Built a metadata-tagged chunking + semantic-filtering retrieval layer over ChromaDB and Azure OpenAI (p95 3.8s → 1.7s), and a RAGAS + LLM-as-judge eval harness gating answers at a 0.96 faithfulness threshold with HIPAA-aligned PII/PHI redaction. Designed the 5-stage deterministic crisis-response state machine, and ran a multi-run ablation study to choose the peer-knowledge configuration that shipped.",
    stack: ["Python", "Azure OpenAI", "ChromaDB", "LangExtract", "RAGAS", "FastAPI"],
    tenure: "1 yr 4 mo",
    product: "KALM (MyTrailer)",
    domain: "clinical AI / healthcare",
    columns: [
      { label: "documents_ingested", value: "1.5K+ (via LangExtract)" },
      { label: "annotation_saved", value: "15 hrs/week" },
      { label: "p95_latency", value: "3.8s → 1.7s (-55%)" },
      { label: "faithfulness", value: "0.96 (200-query eval)" },
      { label: "crisis_routing", value: "5-stage deterministic state machine" },
      { label: "compliance", value: "HIPAA-aligned PII/PHI" },
    ],
    highlight: { column: "p95_latency", value: "3.8s → 1.7s", label: "p95 latency" },
    link: { label: "Visit KALM (MyTrailer)", href: "https://kalm-omega.vercel.app/", kind: "live" },
  },
  {
    role: "Senior Data Engineer",
    company: "TresVista",
    client: "CPP Investments",
    file: "tresvista_cpp.sql",
    span: "Oct 2023 — Aug 2024",
    body: "Designed ELT pipelines on a Databricks Medallion architecture orchestrating portfolio analytics for a $550B+ AUM fund-of-funds client (+30% reliability). Architected an event-driven AWS SQS/SNS → S3 ingestion system processing 1.2 TB/day, orchestrated with Airflow on AWS MWAA, and tuned high-cardinality tables with Delta Lake Z-Ordering — cutting compute $42K/year and median query latency 38%. Integrated 7 market & alt-data feeds via a custom API connector with PyTest data-contract CI gates (45% less manual analysis, 100% SLA). Mentored a team of 4 data analysts and received the Best Mentor Award.",
    stack: ["Databricks", "PySpark", "Delta Lake", "AWS", "Airflow", "PyTest"],
    tenure: "11 mo",
    product: "Portfolio Analytics",
    domain: "finance / data engineering",
    columns: [
      { label: "aum_supported", value: "$550B+ fund-of-funds" },
      { label: "ingestion_volume", value: "1.2 TB/day" },
      { label: "compute_savings", value: "$42K/year" },
      { label: "query_latency", value: "38% faster" },
      { label: "manual_analysis", value: "-45% (at 100% SLA)" },
      { label: "data_feeds", value: "7 integrated" },
      { label: "mentoring", value: "4 data analysts · Best Mentor Award" },
    ],
    highlight: { column: "ingestion_volume", value: "1.2 TB/day", label: "ingestion volume" },
  },
  {
    role: "Senior Data Engineer",
    company: "LTIMindtree",
    client: "Carrier Global",
    file: "ltimindtree_sr_de.sql",
    span: "Jul 2021 — Oct 2023",
    body: "Directed technical planning, code reviews, and Agile delivery across 5+ enterprise clients. Led the migration of legacy infrastructure to AWS Glue and Snowflake with SCD Type 2 history tracking — securing $650K/year in operating savings and lifting data-freshness SLAs to 99.9%. Built curated reporting datasets feeding Power BI (NA) and AWS QuickSight (EU) across SQL Server, Oracle, and Snowflake, standardizing the metrics consumed by C-suite across both regions.",
    stack: ["AWS Glue", "Snowflake", "Airflow", "Power BI", "QuickSight"],
    tenure: "2 yrs 4 mo",
    product: "Enterprise Data Infrastructure",
    domain: "enterprise / data engineering",
    columns: [
      { label: "clients", value: "5+ enterprise clients" },
      { label: "operating_savings", value: "$650K/year" },
      { label: "data_freshness", value: "99.9% SLA" },
      { label: "migration", value: "legacy to AWS Glue/Snowflake" },
      { label: "reporting", value: "Power BI (NA) & QuickSight (EU)" },
    ],
    highlight: { column: "operating_savings", value: "$650K/year", label: "operating savings" },
  },
  {
    role: "Data Engineer",
    company: "LTIMindtree",
    client: "Carrier Global",
    file: "ltimindtree_de.sql",
    span: "Jul 2020 — Jul 2021",
    body: "Overhauled legacy batch ETL, tuning Spark and Snowflake via predicate pushdown and indexing strategies to accelerate monthly regulatory reporting timelines by 80%. Built a schema-validation framework across 7+ downstream reporting pipelines, catching schema drift and cutting production data errors by 63%.",
    stack: ["Spark", "Snowflake", "Python", "SQL"],
    tenure: "1 yr 1 mo",
    product: "Reporting Pipelines",
    domain: "enterprise / data engineering",
    columns: [
      { label: "regulatory_reporting", value: "-80% timelines" },
      { label: "production_errors", value: "-63%" },
      { label: "pipelines_validated", value: "7+ downstream" },
      { label: "tuning_strategies", value: "predicate pushdown & indexing" },
    ],
    highlight: { column: "regulatory_reporting", value: "-80%", label: "regulatory reporting timelines" },
  },
];

/* The three numbers on the Experience box of the home screen. */
export const HEADLINES: Fact[] = [
  { value: "5+ years", label: "building pipelines" }, // readme.summary
  { value: "$650K", label: "saved a year" }, // LTIMindtree, Carrier Global
  { value: "1.2 TB", label: "moved a day" }, // TresVista, CPP Investments
];

/** Employer of record, with the client the work was delivered to. */
export const employer = (e: Experience) =>
  e.client ? `${e.company} · client: ${e.client}` : e.company;

/* ── SKILLS (6 domains) ────────────────────────────────────────────────── */
export const SKILLS: SkillDomain[] = [
  { name: "languages", tools: ["Python", "PySpark", "SQL", "Scala", "Java", "Pandas", "Bash", "TypeScript"], color: accentColor.blue, accent: "blue" },
  { name: "orchestration", tools: ["Airflow", "Spark", "Kafka", "Flink", "Faust", "dbt", "AWS Glue", "Hive", "Hadoop"], color: accentColor.amber, accent: "amber" },
  { name: "lakehouse & storage", tools: ["Databricks", "Snowflake", "BigQuery", "Delta Lake", "Apache Iceberg", "DuckDB", "PostgreSQL", "MinIO"], color: accentColor.teal, accent: "teal" },
  { name: "cloud & devops", tools: ["AWS", "Azure", "GCP", "Docker", "Kubernetes", "Terraform", "GitHub Actions", "CloudWatch", "Grafana"], color: accentColor.green, accent: "green" },
  { name: "modeling & quality", tools: ["Medallion", "Dimensional Modeling", "SCD Type 1 & 2", "Data Contracts", "Data Quality", "PyTest", "Power BI", "QuickSight"], color: accentColor.blue, accent: "blue" },
  { name: "ai systems", tools: ["RAG", "LangChain", "Azure OpenAI", "ChromaDB", "RAGAS", "LLM-as-a-Judge", "MCP", "Claude Code", "FastAPI", "SageMaker", "Weights & Biases"], color: accentColor.teal, accent: "teal" },
];

export const TOOL_COLORS: Record<string, string> = {};
SKILLS.forEach((domain) => {
  domain.tools.forEach((tool) => {
    TOOL_COLORS[tool] = domain.color!;
  });
});

/* ── PROJECTS — listed in the order they should be read ────────────────── */
export const PROJECTS: Project[] = [
  {
    id: "p1", file: "ragnaroq.sql", name: "RAGnaroq", slug: "ragnaroq",
    problem: "Documents lose their order, and sometimes their numbers, on the way into a RAG index. OCR can misread a date and still report high confidence.",
    approach: "An open-source Python package that turns a folder of PDF, Office, web, and data files into cited chunks. Fixed rules mark every line accepted, flagged, or blocked, and a PDF line is accepted only when an independent OCR reading agrees on every number and negation. It adds keyword, vector, and hybrid search and a read-only MCP server. The core runs offline and uses no language model.",
    outcome: "On 3,712 lines from held-out synthetic IRS scans, adding a third reader cut the lines a person had to check from 1,072 to 632. None of the 440 lines it settled was wrong on a number, date, or negation.",
    metrics: [
      { label: "lines to check by hand", value: "1,072 → 632", accent: true },
      { label: "chunking strategies", value: "8" },
      { label: "license", value: "Apache 2.0" },
    ],
    stack: ["Python", "Tesseract OCR", "BM25", "Vector Search", "MCP", "Pydantic"],
    links: [
      { label: "PyPI", href: "https://pypi.org/project/ragnaroq/", kind: "live" },
      { label: "repo", href: "https://github.com/pTidke/ragnaroq", kind: "repo" },
    ],
  },
  {
    id: "p2", file: "allyvation.sql", name: "Allyvation", slug: "allyvation",
    status: "private · pre-launch",
    problem: "Research on Indian equities is only as good as the exchange file behind it. One bad price quietly breaks every signal built on top.",
    approach: "An end-of-day research platform with a screener, company charts, and plain-language explanations. Python pipelines validate NSE and BSE files and stop on bad data instead of publishing it. Airflow 3 runs them on a Terraform-built server, with prices in Neon Postgres and Parquet history in Cloudflare R2. The result is a static Next.js site where every page shows the trading date behind its numbers.",
    metrics: [
      { label: "listings covered", value: "4,974", accent: true },
      { label: "technical indicators", value: "87" },
      { label: "nightly run to live site", value: "72 min" },
    ],
    stack: ["Python", "Airflow", "PostgreSQL", "Parquet", "Cloudflare", "Terraform", "Next.js"],
  },
  {
    id: "p3", file: "all_about_tax.sql", name: "All About Tax", slug: "all_about_tax",
    problem: "General chatbots answer tax questions from memory, with no source and no date. A wrong answer is worse than no answer.",
    approach: "An assistant for Indian income tax that answers only from reviewed official sources and cites the passage it used. When nothing in the library supports an answer, it says so without calling the model. The server checks every citation, and documents pass a human review before they can be cited, with RAGnaroq reading the scans.",
    metrics: [
      { label: "answers", value: "evidence only", accent: true },
      { label: "citations", value: "server-checked" },
      { label: "retrieval", value: "Postgres FTS" },
    ],
    stack: ["Next.js", "React", "Azure OpenAI", "PostgreSQL", "Prisma", "GitHub Actions"],
    links: [
      { label: "live site", href: "https://allabouttax.vercel.app/", kind: "live" },
      { label: "repo", href: "https://github.com/pTidke/nextjs-allabouttax", kind: "repo" },
    ],
  },
  {
    id: "p4", file: "medi_vu.sql", name: "Medi-Vu", slug: "medi_vu",
    problem: "Rankings of healthcare access often rest on weights nobody can justify. The question was whether a defensible statewide index could be built and shown to hold up.",
    approach: "A Python pipeline scores all 1,389 California ZIP code areas on six indicators, using road drive times to care. Monte Carlo runs give each area a rank interval instead of only a rank, and the map hatches the areas that can't be placed with confidence.",
    outcome: "The choice of weights barely matters: every scheme agrees at a rank correlation of 0.94 to 0.97. Population does. Areas under 6,000 residents land in the worst tenth about 31% of the time, against 1.6% for larger ones, and a typical rank could move by about 300 places.",
    metrics: [
      { label: "ZIP code areas", value: "1,389", accent: true },
      { label: "reliably worst tenth", value: "85" },
      { label: "agreement across weights", value: "0.94–0.97" },
    ],
    stack: ["Python", "Pandera", "GeoPandas", "MapLibre", "PMTiles", "Next.js"],
    links: [
      { label: "live site", href: "https://medi-vu-deep.vercel.app/", kind: "live" },
      { label: "repo", href: "https://github.com/pTidke/medi-vu-deep", kind: "repo" },
    ],
  },
  {
    id: "p5", file: "risk_pulse.sql", name: "Risk Pulse", slug: "risk_pulse",
    problem: "Portfolio risk signals arrive too slowly and too far from the data to act on in real time.",
    approach: "A real-time Kafka pipeline computing 5-min VWAP, volatility, and drawdown alerts into a date-partitioned Parquet lake on embedded DuckDB — with dbt marts under enforced data contracts, an Iceberg/MinIO snapshot benchmarked against Parquet, and a RAG layer for natural-language risk queries.",
    metrics: [
      { label: "warm p50", value: "11ms → 0.5ms", accent: true },
      { label: "data-quality tests", value: "10" },
      { label: "equity symbols", value: "8" },
    ],
    stack: ["Kafka", "DuckDB", "dbt", "Apache Iceberg", "MinIO", "Azure OpenAI"],
    links: [
      { label: "repo", href: "https://github.com/pTidke/RiskPulse", kind: "repo" },
    ],
  },
  {
    id: "p6", file: "iconnect_calls.sql", name: "I-CONNECT Calls", slug: "iconnect_calls",
    status: "private · pre-pilot",
    problem: "Volunteers want to video chat with older adults who may have hearing loss, low vision, memory issues, or tremors. Ordinary meeting apps ask too much of them.",
    approach: "A calling app for a nonprofit, built with a collaborator. Older adults join from one link with no account, see three large controls, and can follow live captions. Volunteers get a Mac and Windows app with scheduling, shared documents, and call notes drafted from a one-minute voice memo. Row-level security limits each volunteer to their own calls.",
    metrics: [
      { label: "account needed to join", value: "none", accent: true },
      { label: "controls in a call", value: "3" },
      { label: "desktop", value: "Mac + Windows" },
    ],
    stack: ["TypeScript", "React", "Electron", "Supabase", "Daily", "Claude API"],
  },
  {
    id: "p7", file: "trafficsens_ai.sql", name: "TrafficSensAI", slug: "trafficsens_ai",
    problem: "Accident severity and persistent hotspots are hard to predict from raw geospatial data.",
    approach: "A team project I led: DBSCAN clustering finds the hotspot corridors, and a Random Forest classifier predicts severity, served over a Flask REST API.",
    metrics: [
      { label: "incidents", value: "487K", accent: true },
      { label: "weighted F1", value: "86.3%" },
      { label: "classifier", value: "Random Forest" },
    ],
    stack: ["Python", "Scikit-Learn", "DBSCAN", "Random Forest", "Flask", "ArcGIS"],
    links: [
      { label: "live demo", href: "https://trafficsensai.onrender.com/", kind: "live" },
      { label: "repo", href: "https://github.com/pTidke/TrafficSensAI", kind: "repo" },
    ],
  },
];

/* ── EDUCATION ─────────────────────────────────────────────────────────── */
export const EDUCATION: Education[] = [
  {
    school: "San Diego State University",
    degree: "M.S. Big Data Analytics",
    span: "Aug 2024 — May 2026",
    detail: "Academic Excellence Award · CGPA 4.0/4.0 — distributed data systems, ML, and applied LLMs.",
    coursework: [
      "Deep Learning", "Data Mining", "Big Data Engineering", "Statistical Learning",
      "Data Visualization", "AI & Machine Learning", "Cloud Computing", "Cybersecurity",
      "Natural Language Processing",
    ],
    accent: "blue",
  },
  {
    school: "Indian Institute of Information Technology, Design and Manufacturing, Jabalpur",
    degree: "B.Tech, Computer Science and Engineering",
    span: "Aug 2016 — May 2020",
    detail: "Core fundamentals in Computer Science and Engineering · CGPA 3.2/4.0.",
    coursework: [
      "Data Structures", "Algorithms", "Database Systems", "Operating Systems",
      "Computer Networks", "Software Engineering", "Object-Oriented Programming",
      "Web Technologies", "Cryptography & Network Security",
    ],
    accent: "teal",
  },
];

/* ── CERTIFICATES + AWARDS ─────────────────────────────────────────────── */
export const CERTIFICATES: Certificate[] = [
  {
    title: "Fabric Data Engineer Associate (DP-700)",
    issuer: "Microsoft",
    span: "Issued Dec 2026",
    href: "https://learn.microsoft.com/en-us/users/prajwaltidke-0602/credentials/750796ae70535187",
  },
  {
    title: "Azure Databricks Data Engineer Associate (DP-750)",
    issuer: "Microsoft",
    span: "Issued 2026",
    href: "https://learn.microsoft.com/api/credentials/share/en-us/PRAJWALTIDKE-0602/A1338BA04E166674?sharingId=1ED3CF2F4236EAE2",
  },
  {
    title: "Azure AI Cloud Developer Associate (AI-200)",
    issuer: "Microsoft",
    span: "Issued 2026",
    href: "https://learn.microsoft.com/api/credentials/share/en-us/PRAJWALTIDKE-0602/51D983FD1CBB494D?sharingId=1ED3CF2F4236EAE2",
  },
  {
    title: "dbt Fundamentals",
    issuer: "dbt Labs",
    span: "Issued Jun 2026",
    href: "https://credentials.getdbt.com/acdb0463-e895-4a9b-a776-c26b8b913bd1#acc.TiNkupyV",
  },
  {
    title: "Data Engineer",
    issuer: "DataCamp",
    span: "Issued Apr 2026",
    href: "https://www.datacamp.com/certificate/DE0010911538103",
  },
  {
    title: "Data Scientist",
    issuer: "DataCamp",
    span: "Issued Apr 2026",
    href: "https://www.datacamp.com/certificate/DS0029871418512",
  },
  {
    title: "AI Engineer for Data Scientists Associate",
    issuer: "DataCamp",
    span: "Issued May 2026",
    href: "https://www.datacamp.com/certificate/AEDS0010526670380",
  },
  {
    title: "Academy Accreditation - Platform Administrator",
    issuer: "Databricks",
    span: "Issued Apr 2026",
    href: "https://credentials.databricks.com/41e85afb-6ad4-4d06-986d-67a99062454d#acc.hoWNrAeM",
  },
  {
    title: "Academy Accreditation - GCP Databricks Platform Architect",
    issuer: "Databricks",
    span: "Issued Apr 2026",
    href: "https://credentials.databricks.com/fb839461-de47-4071-a903-798f63109094#acc.apuhrIlR",
  },
  {
    title: "Academy Accreditation - AWS Databricks Platform Architect",
    issuer: "Databricks",
    span: "Issued Apr 2026",
    href: "https://credentials.databricks.com/730c4b36-fcde-4a5c-9272-22ac83d6e427#acc.6mnTXK2q",
  },
  {
    title: "Academy Accreditation - Azure Databricks Platform Architect",
    issuer: "Databricks",
    span: "Issued Apr 2026",
    href: "https://credentials.databricks.com/0f18894a-b8ea-48dc-bafb-657699b6323c#acc.C9YbKgjq",
  },
  {
    title: "Academy Accreditation - AI Agent Fundamentals",
    issuer: "Databricks",
    span: "Issued Apr 2026",
    href: "https://credentials.databricks.com/a7e8dd14-9063-49c4-9135-3e48fc99641e#acc.qrjs7AIb",
  },
  {
    title: "Academy Accreditation - Databricks Fundamentals",
    issuer: "Databricks",
    span: "Issued Apr 2026",
    href: "https://credentials.databricks.com/a7e8dd14-9063-49c4-9135-3e48fc99641e#acc.qrjs7AIb",
  },
  {
    title: "Academy Accreditation - Generative AI Fundamentals",
    issuer: "Databricks",
    span: "Issued Apr 2026",
    href: "https://credentials.databricks.com/9a15582e-f54c-4c89-aeaa-474004ca8227#acc.DrF7CIfl",
  },
  {
    title: "LTI GoMX Business Unit of the Year",
    issuer: "LTIMindtree",
    span: "Awarded 2022",
  },
];

/* ── PHOTOGRAPHY ───────────────────────────────────────────────────────────
   Off-the-clock frames. The list (paths, dimensions, EXIF) is generated by
   scripts/optimize-photos.mjs from originals in photo-src/ — re-run it after
   adding photos. PHOTO_META holds the written description of each frame (alt),
   and optionally a title or location; everything else is read from EXIF. */
export const PHOTO_META: Record<string, { title?: string; location?: string; alt: string }> = {
  "/photography/02.jpg": { alt: "Palm trunks and rooftops in silhouette against a burning orange sunset over the ocean" },
  "/photography/03.jpg": { alt: "House with a glowing window in silhouette under a pink and purple sky" },
  "/photography/04.jpg": { alt: "Empty rocking chair on a shaded porch facing the sea" },
  "/photography/05.jpg": { alt: "The Hollywood sign and its radio tower on a red hillside" },
  "/photography/06.jpg": { alt: "Rear quarter of a silver Toyota Supra parked on the street" },
  "/photography/07.jpg": { alt: "Rear of a green Ferrari with a Montana plate" },
  "/photography/08.jpg": { alt: "Close-up of a Ferrari badge on dark bodywork" },
  "/photography/09.jpg": { alt: "Black Rolls-Royce parked beside a row of parking meters" },
  "/photography/10.jpg": { alt: "Headlight and curved bonnet of a dark sports car, seen from above" },
  "/photography/12.jpg": { alt: "Flock of bright orange flamingos framed by purple flowers" },
  "/photography/13.jpg": { alt: "Toucan with an orange beak among green leaves" },
  "/photography/14.jpg": { alt: "Giant panda walking across rocks" },
  "/photography/15.jpg": { alt: "Blue coastline with a headland beyond green shrubs" },
  "/photography/16.jpg": { alt: "Tiger resting on a rock among bamboo" },
  "/photography/17.jpg": { alt: "Wooden pier over calm surf at an orange sunset" },
  "/photography/18.jpg": { alt: "Small sailboats on glittering turquoise water" },
  "/photography/19.jpg": { alt: "Mission-style clock tower framed by a timber pergola" },
  "/photography/20.jpg": { alt: "Black and white portrait of a classic Chevrolet at a car show" },
  "/photography/21.jpg": { alt: "Paraglider in silhouette above a hazy sea" },
  "/photography/22.jpg": { alt: "Aircraft wingtip seen through a cabin window" },
  "/photography/23.jpg": { alt: "Close profile of a gull against blue water" },
  "/photography/24.jpg": { alt: "Hazy pink sunset over a beach with mountains behind" },
  "/photography/25.jpg": { alt: "Front wheel and side vents of a silver Corvette Stingray" },
  "/photography/26.jpg": { alt: "Grille and round headlights of a vintage Rolls-Royce in the dark" },
  "/photography/27.jpg": { alt: "United Airlines jet taxiing below a hillside of houses" },
  "/photography/28.jpg": { alt: "Rolls-Royce badge above a California number plate" },
  "/photography/29.jpg": { alt: "Domed statehouse at the end of a city street under a grey sky" },
  "/photography/30.jpg": { alt: "Bright blue Dodge Challenger on a snowy drive" },
  "/photography/31.jpg": { alt: "The Milky Way across a dark sky" },
  "/photography/32.jpg": { alt: "Marina Bay Sands towers in Singapore from below" },
  "/photography/33.jpg": { alt: "Indoor waterfall falling from a glass dome as a train passes" },
  "/photography/34.jpg": { alt: "Sunlight through a curved lattice of glass and steel" },
  "/photography/35.jpg": { alt: "Surfboard edge in the foreground of a sandy beach" },
  "/photography/36.jpg": { alt: "Moonlit mountains and a tent under a deep blue sky" },
  "/photography/37.jpg": { alt: "In-N-Out Burger sign on a cream building" },
  "/photography/38.jpg": { alt: "Person sitting on a cliff edge above the ocean, a bird beside them" },
  "/photography/39.jpg": { alt: "Cable car crossing blue sky between tall trees" },
  "/photography/40.jpg": { alt: "Lone figure walking past a lit kiosk on a foggy night" },
  "/photography/41.jpg": { alt: "Statue of a sailor kissing a nurse by the harbour" },
  "/photography/42.jpg": { alt: "Photographer on a clifftop platform facing the sea" },
  "/photography/43.jpg": { alt: "Ornate Chicago towers from street level in black and white" },
  "/photography/44.jpg": { alt: "Glass skyscraper fading into fog" },
  "/photography/45.jpg": { alt: "Stone church spire in front of a glass tower" },
  "/photography/46.jpg": { alt: "The Chicago Theatre sign lit up at night" },
  "/photography/47.jpg": { alt: "Stone campus gates at dusk with a view down the street" },
  "/photography/48.jpg": { alt: "Brick house with white shutters in the snow" },
  "/photography/49.jpg": { alt: "Snow-covered path beside a row of stone pillars" },
  "/photography/50.jpg": { alt: "Red sandstone peak in evening light" },
  "/photography/51.jpg": { alt: "Brown horse grazing in a green field below red cliffs" },
  "/photography/52.jpg": { alt: "Front of a white BMW with small toy bears on the bonnet" },
  "/photography/53.jpg": { alt: "Curving orange walls of a slot canyon" },
  "/photography/54.jpg": { alt: "Lionfish against bright blue water" },
  "/photography/55.jpg": { alt: "Shoreline where red desert meets blue water, from above" },
  "/photography/56.jpg": { alt: "Meerkat sitting on a branch and looking at the camera" },
  "/photography/57.jpg": { alt: "Coiled rattlesnake against a black background" },
  "/photography/58.jpg": { alt: "Carved sandstone temple with five spires and a broad staircase" },
  "/photography/59.jpg": { alt: "Ferris wheel behind a Coffee Bean and Tea Leaf sign" },
  "/photography/60.jpg": { alt: "Street singer in a white suit performing on a pier" },
  "/photography/61.jpg": { alt: "Yellow Ferrari parked outside a yellow building with striped awnings" },
  "/photography/62.jpg": { alt: "Nose of a yellow Ferrari in low sunlight" },
  "/photography/63.jpg": { alt: "Couple embracing beside a red tandem bicycle" },
  "/photography/64.jpg": { alt: "Passenger jet passing between trees under a cloudy sky" },
  "/photography/65.jpg": { alt: "Harbour full of moored boats from the air" },
  "/photography/66.jpg": { alt: "Glass tower between Chicago high-rises under storm clouds" },
  "/photography/67.jpg": { alt: "Pelican gliding over a misty shore in black and white" },
  "/photography/68.jpg": { alt: "Surfer carrying a white board down to pale green waves" },
  "/photography/69.jpg": { alt: "Two people sitting close together, looking out to sea" },
  "/photography/70.jpg": { alt: "Waterfront hotels lit up at night with reflections in the bay" },
  "/photography/71.jpg": { alt: "San Diego skyline at night reflected in the water" },
};

export const PHOTOS: Photo[] = GENERATED_PHOTOS.map((p) => ({
  ...p,
  ...PHOTO_META[p.src],
}));

/* ── AI ASSISTANT — questions offered in an empty chat ─────────────────── */
export const ASK_SUGGESTIONS = [
  "What did he build at CPP Investments?",
  "What are his technical skills?",
  "How can I reach him?",
];

/* ── derived file slugs ────────────────────────────────────────────────── */
export const skillFile = (d: SkillDomain) =>
  `${d.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")}.yml`;

/* ── FILE EXPLORER TREE ────────────────────────────────────────────────────
   experience/ and skills/ are collapsible folders (like projects/), each
   holding one file per role / domain. Leaves open the matching modal. */
export const TREE: TreeNode[] = [
  {
    key: "models",
    label: "models/",
    children: [
      { key: "about", label: "about.md", modal: "about", dot: "blue" },
      { key: "education", label: "education.sql", modal: "education", dot: "blue" },
      { key: "certificates", label: "certificates.sql", modal: "certificates", dot: "amber" },
      {
        key: "f-experience",
        label: "experience/",
        children: EXPERIENCE.map((e, i) => ({
          key: `exp${i}`,
          label: e.file,
          modal: `exp:${i}` as const,
          dot: "teal" as const,
        })),
      },
      {
        key: "f-skills",
        label: "skills/",
        children: SKILLS.map((d, i) => ({
          key: `skill${i}`,
          label: skillFile(d),
          modal: `skill:${i}` as const,
          dot: "teal" as const,
        })),
      },
      {
        key: "f-projects",
        label: "projects/",
        children: PROJECTS.map((p, i) => ({
          key: p.id,
          label: p.file,
          modal: `proj:${i}` as const,
          dot: "amber" as const,
        })),
      },
      { key: "gallery", label: "gallery.parquet", modal: "gallery", dot: "violet" },
      { key: "contact", label: "contact.md", modal: "contact", dot: "green" },
    ],
  },
  { key: "resume", label: "resume.pdf", resume: true },
];

/* ── ⌘K JUMP LIST ──────────────────────────────────────────────────────────
   Real, human names grouped by area so the console reads like a menu, not a
   list of filenames. Each item opens a section or a modal directly. */
export const JUMP_GROUPS: JumpGroup[] = [
  {
    label: "About",
    items: [
      { key: "about", title: "About", hint: "summary · stack · links", file: "about.md", accent: "blue", modal: "about" },
      { key: "education", title: "Education", hint: "MS Big Data Analytics · SDSU", file: "education.sql", accent: "blue", modal: "education" },
      { key: "certificates", title: "Certificates & awards", hint: `${CERTIFICATES.length} entries`, file: "certificates.sql", accent: "amber", modal: "certificates" },
      { key: "gallery", title: "Photography", hint: "off the clock · gallery", file: "gallery.parquet", accent: "violet", modal: "gallery" },
    ],
  },
  {
    label: "Experience",
    items: EXPERIENCE.map((e, i) => ({
      key: `exp${i}`,
      title: employer(e),
      hint: e.role,
      file: e.file,
      accent: "teal" as const,
      modal: `exp:${i}` as const,
    })),
  },
  {
    label: "Skills",
    items: SKILLS.map((s, i) => ({
      key: `skill${i}`,
      title: s.name,
      hint: `${s.tools.length} tools`,
      file: skillFile(s),
      accent: "teal" as const,
      modal: `skill:${i}` as const,
    })),
  },
  {
    label: "Projects",
    items: PROJECTS.map((p, i) => ({
      key: p.id,
      title: p.name,
      hint: p.status ?? "case study",
      file: p.file,
      accent: "amber" as const,
      modal: `proj:${i}` as const,
    })),
  },
  {
    label: "Contact",
    items: [
      { key: "contact", title: "Contact", hint: "email · links · résumé", file: "contact.md", accent: "green", modal: "contact" },
    ],
  },
];

/* Build provenance — counted from the real models, so the console never lies. */
const countModels = (nodes: TreeNode[]): number =>
  nodes.reduce((n, t) => n + (t.children ? countModels(t.children) : t.resume ? 0 : 1), 0);

export const BUILD = { pass: countModels(TREE), warn: 0, error: 0 };
