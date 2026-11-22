import { useRef, useState } from 'react';
import type { UploadStep as Def } from '../../domain/types';
import { useApp } from '../../state/AppProvider';
import { useT } from '../../i18n/useT';
import { Avatar } from '../../ui/Avatar';
import { Button } from '../../ui/Button';
import type { StepProps } from './types';
import { StepBody, StepFooter, usePendingAnswer } from './StepFrame';
import { Group } from '../../ui/Group';
import { useFocusOnChange } from '../../ui/useFocusOnChange';

export function UploadStep({ def, answer, onAnswer }: StepProps<Def>) {
  const { persona } = useApp();
  const t = useT();
  const [file, setFile] = useState<string | null>(answer?.kind === 'upload' ? answer.fileName : null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  useFocusOnChange(file, file ? nextRef : addRef);
  usePendingAnswer(file ? { kind: 'upload', fileName: file } : null);
  return (
    <>
      <StepBody>
        <p className="step-desc" lang="pl">{def.description}</p>
        {file ? (
          <Group>
            <div className="n-r upload-row">
              <Avatar initials={persona.initials} photo={persona.photo} size={56} />
              <span className="tx"><b>{file}</b></span>
            </div>
          </Group>
        ) : null}
      </StepBody>
      <StepFooter>
        {file ? (
          <>
            <Button ref={nextRef} onClick={() => onAnswer({ kind: 'upload', fileName: file })}>{t('Dalej')}</Button>
            <Button variant="secondary" onClick={() => setFile(null)}>{t('Usuń')}</Button>
          </>
        ) : (
          <Button ref={addRef} icon="doc" onClick={() => setFile(def.sampleFileName)}>{t('Dodaj zdjęcie')}</Button>
        )}
      </StepFooter>
    </>
  );
}
