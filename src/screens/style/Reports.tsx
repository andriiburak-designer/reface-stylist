import { StyleReport } from './StyleReport';
import { colorReport, hairColorReport, makeupReport, makeupShadesReport } from './content';

const reports = { color: colorReport, 'hair-color': hairColorReport, makeup: makeupReport, 'makeup-tips': makeupShadesReport };

/** Registry entry point: <Reports report="color" /> */
export default function Reports({ report }: { report: keyof typeof reports }) {
  return <StyleReport copy={reports[report]} />;
}
