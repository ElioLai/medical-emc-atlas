import { emissions } from './emissions';
import { lanCases } from './lanCases';
import { conducted } from './conducted';
import { radiated } from './radiated';
import { type Cases, type Test, type Mode, tests } from './model';

export const cases: Record<Test, Cases> = { ...emissions, ...conducted, ...radiated };
export const issuesFor = (mode: Mode) => mode === 'ce-lan' ? lanCases : cases[tests[mode]];
export const firstIssue = (m: Mode) => (m === 're-hf' ? 3 : m === 'air' ? 1 : 0);

// Certain findings refer to one specific setup. Change the demonstrated variant
// with the case, without starting the animation or simulating a product fault.
export function scenario(m: Mode, i: number): Mode {
  if (tests[m] === 'esd') return i === 2 ? 'contact' : i === 1 ? 'air' : m;
  if (tests[m] === 're' && i === 3) return 're-hf';
  return m;
}
export const emission = (m: Mode) => ['ce', 're', 'harmonics', 'flicker'].includes(tests[m]);
