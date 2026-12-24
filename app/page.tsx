import Workspace from "@/components/Workspace";
import { employer, EXPERIENCE, profile, PROJECTS, readme, RESUME_URL } from "@/lib/data";

export default function Page() {
  return (
    <div className="min-h-screen p-2.5 sm:p-4">
      <Workspace />
      <noscript>
        <style>{`.boot, .shell { display: none !important; }`}</style>
        <PlainPage />
      </noscript>
    </div>
  );
}

/* The same facts as plain HTML, for a browser with scripts turned off. */
function PlainPage() {
  return (
    <main className="mx-auto max-w-[660px] border border-line-mid bg-window px-6 py-8 text-[15px] leading-[1.6] text-ink-soft">
      <h1 className="text-[34px] font-semibold leading-[1.1] text-ink-bright">
        {profile.name}
      </h1>
      <p className="mt-2 text-ink-muted">
        {profile.title} · {profile.location}
      </p>
      <p className="mt-4">{readme.tagline}</p>
      <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[13px] text-accent-blue">
        <a href={RESUME_URL}>resume.pdf</a>
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <a href={`https://${profile.github}`}>github</a>
        <a href={`https://${profile.linkedin}`}>linkedin</a>
      </p>
      <h2 className="mt-8 text-[24px] font-semibold text-ink-bright">Experience</h2>
      {EXPERIENCE.map((e) => (
        <p key={e.file} className="mt-3">
          <strong className="font-semibold text-ink-bright">{e.role}</strong>, {employer(e)} ({e.span})
        </p>
      ))}
      <h2 className="mt-8 text-[24px] font-semibold text-ink-bright">Projects</h2>
      {PROJECTS.map((p) => (
        <p key={p.id} className="mt-3">
          <strong className="font-semibold text-ink-bright">{p.name}</strong>. {p.approach}
        </p>
      ))}
    </main>
  );
}
