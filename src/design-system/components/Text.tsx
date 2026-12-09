import type { ElementType, HTMLAttributes, ReactNode } from 'react';

/** Typography — every variant maps 1:1 to a --text-* token (see tokens.css). */
export type TextVariant =
  | 'display-onboarding'
  | 'display-serif'
  | 'title-xl'
  | 'title-lg'
  | 'title-md'
  | 'name-serif'
  | 'quote'
  | 'heading-sans'
  | 'value-lg'
  | 'lead'
  | 'lead-alt'
  | 'subtitle'
  | 'card-title'
  | 'list-title'
  | 'body'
  | 'strong'
  | 'tab'
  | 'caption'
  | 'meta'
  | 'section-head'
  | 'spec-label'
  | 'eyebrow';

export type TextTone = 'primary' | 'body' | 'secondary' | 'tertiary' | 'placeholder' | 'inverse';

export const textVariants: TextVariant[] = [
  'display-onboarding', 'display-serif', 'title-xl', 'title-lg', 'title-md', 'name-serif', 'quote',
  'heading-sans', 'value-lg', 'lead', 'lead-alt', 'subtitle', 'card-title', 'list-title', 'body',
  'strong', 'tab', 'caption', 'meta', 'section-head', 'spec-label', 'eyebrow',
];

export function Text({
  as: As = 'p',
  variant = 'body',
  tone,
  align,
  className = '',
  children,
  ...rest
}: {
  as?: ElementType;
  variant?: TextVariant;
  tone?: TextTone;
  align?: 'left' | 'center' | 'right';
  children?: ReactNode;
} & HTMLAttributes<HTMLElement>) {
  const cls = ['ds-text', `ds-text--${variant}`, tone && `ds-tone--${tone}`, align && `ds-align--${align}`, className]
    .filter(Boolean)
    .join(' ');
  return (
    <As className={cls} {...rest}>
      {children}
    </As>
  );
}

/** Serif italic emphasis inside a title: <Text variant="display-serif">Your face <Em>analysis</Em></Text> */
export const Em = ({ children }: { children: ReactNode }) => <em className="ds-em">{children}</em>;
