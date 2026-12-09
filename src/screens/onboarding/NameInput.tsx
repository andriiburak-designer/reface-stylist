import { useState, type FormEvent } from 'react';
import { Screen, BigInput, Button } from '../../design-system/components';
import { useFlow } from '../../prototype/FlowContext';
import './onboarding.css';

export default function NameInput({ variant = 'empty' }: { variant?: 'empty' | 'filled' }) {
  const { data, update, next } = useFlow();
  const [name, setName] = useState(data.name || (variant === 'filled' ? 'Samantha' : ''));
  const empty = name.trim().length === 0;

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (empty) return;
    update({ name: name.trim() });
    next();
  };

  return (
    <Screen
      className="onb-name"
      footer={
        <Button className="onb-btn" disabled={empty} onClick={() => submit()}>
          Continue
        </Button>
      }
    >
      <h1 className="onb-title-36">How can we call you?</h1>
      <form className="onb-name__field" onSubmit={submit}>
        <BigInput
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Lucia"
          aria-label="Your name"
          autoComplete="given-name"
          autoCapitalize="words"
          enterKeyHint="done"
        />
      </form>
    </Screen>
  );
}
