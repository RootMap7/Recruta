/** Pipeline stages from spec section 2, in order. */
export const STAGES = [
  "applied",
  "screened",
  "interview",
  "shortlisted",
  "submitted",
  "client_interview",
  "offer",
  "placed",
  "rejected",
  "withdrawn",
] as const;

export type Stage = (typeof STAGES)[number];

export const STAGE_LABELS: Record<Stage, string> = {
  applied: "Applied",
  screened: "Screened",
  interview: "Interview",
  shortlisted: "Shortlisted",
  submitted: "Submitted",
  client_interview: "Client interview",
  offer: "Offer",
  placed: "Placed",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
};

export type StageTone = "default" | "active" | "won" | "lost";

/** Applied is default, Screened through Offer active, Placed won, Rejected and Withdrawn lost. */
export function stageTone(stage: Stage): StageTone {
  switch (stage) {
    case "applied":
      return "default";
    case "placed":
      return "won";
    case "rejected":
    case "withdrawn":
      return "lost";
    default:
      return "active";
  }
}

/** Stages shown as board columns. Rejected and Withdrawn sit behind a filter. */
export const BOARD_STAGES = STAGES.filter((s) => stageTone(s) !== "lost");
