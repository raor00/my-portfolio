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
  children: React.ReactNode;
}

export function Section({ track, labelledBy, tone = "paper", children }: SectionProps) {
  return (
    <section className={`section ${TONES[tone]}`} aria-labelledby={labelledBy} data-track-section={track}>
      <Container>{children}</Container>
    </section>
  );
}
