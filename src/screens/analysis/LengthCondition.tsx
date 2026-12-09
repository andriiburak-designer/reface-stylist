import { AnalysisReport, type ReportVariant } from './AnalysisReport';
import { lengthReport } from './content';

export default function LengthCondition({ variant = 'full' }: { variant?: ReportVariant }) {
  return <AnalysisReport key={variant} copy={lengthReport} variant={variant} />;
}
