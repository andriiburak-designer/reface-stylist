import { AnalysisReport, type ReportVariant } from './AnalysisReport';
import { hairReport } from './content';

export default function HairAnalysis({ variant = 'full' }: { variant?: ReportVariant }) {
  return <AnalysisReport key={variant} copy={hairReport} variant={variant} />;
}
