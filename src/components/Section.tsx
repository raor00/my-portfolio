type Tone = "paper" | "mist" | "petrol";

const TONES: Record<Tone, string> = { paper: "", mist: "tone-mist", petrol: "tone-petrol" };

export function Container({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`container-page ${className}`}>{children}</div>;
}

interface SectionProps {
  /** Reported by the analytics listener when the section is seen. */
  track: string;
  /** Id of the heading that names the section. */
  labelledBy: string;
  tone?: Tone;
  /** Less padding, for short sections that would otherwise float. */
  compact?: boolean;
  children: React.ReactNode;
}

export function Section({ track, labelledBy, tone = "paper", compact = false, children }: SectionProps) {
  return (
    <section className={`${compact ? "section-compact" : "section"} ${TONES[tone]}`} aria-labelledby={labelledBy} data-track-section={track}>
      <Container>{children}</Container>
    </section>
  );
}
