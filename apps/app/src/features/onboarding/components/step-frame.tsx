import {
  StepperActions,
  StepperBody,
  StepperIntro,
  StepperMedia,
} from "@packages/ui/components/ui/stepper";
import { ReadingText, TypographyH1, TypographyLead } from "@packages/ui/components/ui/typography";
import type { ComponentProps, ReactNode } from "react";

export interface StepFrameProps {
  media?: ReactNode;
  mediaTone?: ComponentProps<typeof StepperMedia>["tone"];
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
}

export function StepFrame({
  media,
  mediaTone,
  title,
  description,
  actions,
  footer,
  children,
}: StepFrameProps) {
  return (
    <ReadingText>
      <StepperIntro>
        {media && <StepperMedia tone={mediaTone}>{media}</StepperMedia>}
        <TypographyH1 variant="page" tabIndex={-1}>
          {title}
        </TypographyH1>
        {description && <TypographyLead>{description}</TypographyLead>}
      </StepperIntro>
      {(children || actions || footer) && (
        <StepperBody>
          {children}
          {actions && <StepperActions>{actions}</StepperActions>}
          {footer}
        </StepperBody>
      )}
    </ReadingText>
  );
}
