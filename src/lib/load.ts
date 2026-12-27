import { readFileSync } from "node:fs";
import { join } from "node:path";
import { buildSiteData } from "./data";

// Build-time only: reads the copied research CSVs, plus the seizure annotations from
// PhysioNet's chbNN-summary.txt files, from src/data.
export function loadSiteData() {
  const dir = join(process.cwd(), "src", "data");
  const read = (f: string) => readFileSync(join(dir, f), "utf8");
  return buildSiteData({
    protocols: read("protocols.csv"),
    lopo: read("lopo_per_patient.csv"),
    characteristics: read("patient_characteristics.csv"),
    personalization: read("personalization.csv"),
    seizures: read("physionet_seizures.csv"),
  });
}
