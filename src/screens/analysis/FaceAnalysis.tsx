import { AnalysisReport, type ReportVariant } from './AnalysisReport';
import { faceReport } from './content';

export default function FaceAnalysis({ variant = 'full' }: { variant?: ReportVariant }) {
  return <AnalysisReport key={variant} copy={faceReport} variant={variant} />;
}
