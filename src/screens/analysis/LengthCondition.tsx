import { Screen, Text, Button } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';

// TODO: implement from Figma
export default function LengthCondition(props: Record<string, unknown>) {
  const { next } = useFlow();
  return (
    <Screen center footer={<Button onClick={next}>Continue</Button>}>
      <Text variant="title-xl" align="center">LengthCondition</Text>
      <Text variant="caption" tone="tertiary" align="center">{JSON.stringify(props)}</Text>
    </Screen>
  );
}
