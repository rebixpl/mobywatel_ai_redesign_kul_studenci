import { useState } from 'react';
import type { UploadStep as Def } from '../../domain/types';
import { useApp } from '../../state/AppProvider';
import { useT } from '../../i18n/useT';
import { Avatar } from '../../ui/Avatar';
import { Button } from '../../ui/Button';
import type { StepProps } from './types';
import { StepBody, StepFooter, usePendingAnswer } from './StepFrame';

export function UploadStep({ def, answer, onAnswer }: StepProps<Def>) {
  const { persona } = useApp();
  const t = useT();
  const [file, setFile] = useState<string | null>(answer?.kind === 'upload' ? answer.fileName : null);
  usePendingAnswer(file ? { kind: 'upload', fileName: file } : null);
  return (
    <>
      <StepBody>
        <p className="step-desc" lang="pl">{def.description}</p>
        {file ? (
          <div className="n-grp">
            <div className="n-r upload-row">
              <Avatar initials={persona.initials} photo={persona.photo} size={56} />
              <span className="tx"><b>{file}</b><small>{t('Przykładowy plik. Symulacja.')}</small></span>
            </div>
          </div>
        ) : null}
      </StepBody>
      <StepFooter>
        {file ? (
          <>
            <Button onClick={() => onAnswer({ kind: 'upload', fileName: file })}>{t('Dalej')}</Button>
            <Button variant="secondary" onClick={() => setFile(null)}>{t('Usuń')}</Button>
          </>
        ) : (
          <Button icon="doc" onClick={() => setFile(def.sampleFileName)}>{t('Dodaj zdjęcie')}</Button>
        )}
      </StepFooter>
    </>
  );
}
