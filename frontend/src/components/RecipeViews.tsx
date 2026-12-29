import { Fragment } from "react";

export type RecipeFlowTrack = {
  label: string;
};

export type RecipeFlowPhase = {
  label: string;
  cells: (string | null)[];
};

export type RecipeFlowData = {
  title?: string;
  tracks: RecipeFlowTrack[];
  phases: RecipeFlowPhase[];
};

export function RecipeFlow({ title = "Ablauf mit parallelen Spuren", tracks, phases }: RecipeFlowData) {
  return (
    <section className="my-8" aria-label={title}>
      <h2 className="mb-4 font-display text-2xl">{title}</h2>
      <div className="overflow-x-auto rounded-xl border border-ink/15">
        <div style={{ minWidth: `${180 + tracks.length * 180}px` }}>
          <div
            className="grid"
            style={{ gridTemplateColumns: `minmax(160px, 1fr) repeat(${tracks.length}, minmax(160px, 1fr))` }}
          >
            <div className="border-b border-ink/15 bg-ink/5 p-3 text-xs font-semibold uppercase tracking-wide text-ink/50">
              Phase / Zeit
            </div>
            {tracks.map((track) => (
              <div key={track.label} className="border-b border-l border-ink/15 bg-ink/5 p-3 text-xs font-semibold uppercase tracking-wide text-ink/50">
                {track.label}
              </div>
            ))}
            {phases.map((phase) => (
              <Fragment key={phase.label}>
                <div className="border-b border-ink/10 p-3 text-sm font-medium text-ink">{phase.label}</div>
                {phase.cells.map((cell, index) => (
                  <div key={`${phase.label}-${index}`} className="border-b border-l border-ink/10 p-3 text-sm">
                    {cell && (
                      <span className="inline-flex rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                        {cell}
                      </span>
                    )}
                  </div>
                ))}
              </Fragment>
            ))}
          </div>
        </div>
      </div>

    </section>
  );
}
