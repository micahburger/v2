import { useState } from "react";
import { LAB, LabKey, LabState, labIsOpen } from "../lab";

const TITLES: Record<LabKey, string> = {
  palette: "Colour",
  shift: "Shift",
  clients: "Clients",
  outcomes: "Outcomes",
};

/**
 * The switcher for the interaction explorations. Collapsed it's a single
 * pill in the corner so it stays out of screenshots; open, one segmented
 * row per section, only the ones that apply to the page. "Replay" remounts the quilt, since its build-in only
 * fires the first time it scrolls into view. Nothing at all unless the
 * address has ?lab in it.
 */
export default function LabPanel({
  keys,
  lab,
  setLab,
  onReplay,
}: {
  /** The rows to show (HOME_LAB or CASE_LAB in lab.ts). */
  keys: LabKey[];
  lab: LabState;
  setLab: <K extends LabKey>(key: K, value: LabState[K]) => void;
  /** Omitted where there's nothing to replay (case studies). */
  onReplay?: () => void;
}) {
  const [open, setOpen] = useState(false);
  if (!labIsOpen()) return null;
  return (
    <div className={`lab ${open ? "is-open" : ""}`}>
      {open && (
        <div className="lab__panel" role="group" aria-label="Interaction variants">
          {keys.map((key) => (
            <div className="lab__row" key={key}>
              <span className="lab__title">{TITLES[key]}</span>
              <div className="lab__seg" role="radiogroup" aria-label={TITLES[key]}>
                {LAB[key].map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={lab[key] === option.id}
                    className={lab[key] === option.id ? "is-on" : ""}
                    onClick={() => setLab(key, option.id as LabState[typeof key])}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {onReplay && (
            <button type="button" className="lab__replay" onClick={onReplay}>
              Replay build-ins
            </button>
          )}
        </div>
      )}
      <button
        type="button"
        className="lab__toggle"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? "Close" : "Lab"}
      </button>
    </div>
  );
}
