import "./SkillGrid.css";

const groups = [
  {
    title: "Languages",
    theme: "languages",
    symbol: <path d="m7 7-5 5 5 5m10-10 5 5-5 5M15 3 9 21" />,
    skills: [
      ["TypeScript", "typescript"],
      ["Python", "python"],
      ["JavaScript", "javascript"],
      ["Java", "java"],
      ["C++", "cpp"],
      ["SQL", "sql"],
    ],
  },
  {
    title: "Frontend & Backend",
    theme: "development",
    symbol: <path d="m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5" />,
    skills: [
      ["React", "react"],
      ["Next.js", "nextjs"],
      ["Node.js", "nodejs"],
      ["Spring Boot", "spring"],
      ["FastAPI", "fastapi"],
      ["REST APIs", "rest"],
    ],
  },
  {
    title: "AI & Cloud",
    theme: "cloud",
    symbol: <path d="M10 6c1 5.4 2.6 7 8 8-5.4 1-7 2.6-8 8-1-5.4-2.6-7-8-8 5.4-1 7-2.6 8-8ZM19 1q.6 3.4 4 4-3.4.6-4 4-.6-3.4-4-4 3.4-.6 4-4Z" />,
    skills: [
      ["OpenAI API", "openai"],
      ["Anthropic API", "anthropic"],
      ["AWS Bedrock", "bedrock"],
      ["Amazon S3", "s3"],
      ["Claude Code", "claude-code"],
      ["Codex", "codex"],
    ],
  },
  {
    title: "Data & DevOps",
    theme: "data",
    symbol: (
      <>
        <ellipse cx="12" cy="5" rx="9" ry="3.5" />
        <path d="M3 5v14a9 3.5 0 0 0 18 0V5M3 12a9 3.5 0 0 0 18 0" />
      </>
    ),
    skills: [
      ["PostgreSQL", "postgresql"],
      ["MySQL", "mysql"],
      ["MongoDB", "mongodb"],
      ["Docker", "docker"],
      ["Linux", "linux"],
      ["GitHub Actions", "github-actions"],
    ],
  },
];

export default function SkillGrid() {
  return (
    <div className="skill-grid">
      {groups.map(({ title, theme, symbol, skills }) => (
        <section key={theme} className={`skill-card skill-card--${theme} js-reveal section-fade`}>
          <h3>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {symbol}
            </svg>
            {title}
          </h3>
          <ul>
            {skills.map(([label, icon]) => (
              <li key={icon}>
                <img src={`/skills/${icon}.svg`} alt="" width="48" height="48" />
                {label}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
