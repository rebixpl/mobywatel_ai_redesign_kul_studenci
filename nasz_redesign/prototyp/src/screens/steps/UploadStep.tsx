import { useRef, useState } from 'react';
import type { UploadStep as Def } from '../../domain/types';
import { useApp } from '../../state/AppProvider';
import { useT } from '../../i18n/useT';
import { Avatar } from '../../ui/Avatar';
import { Button } from '../../ui/Button';
import { Icon } from '../../ui/Icon';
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
  // Zdjęcie (do dowodu, prawa jazdy) ma podgląd twarzy; inny plik (np. orzeczenie w PDF) ikonę dokumentu.
  const photo = /\.(jpe?g|png|heic)$/iu.test(def.sampleFileName);
  return (
    <>
      <StepBody>
        <p className="step-desc" lang={t.lang}>{t(def.description)}</p>
        {file ? (
          <Group>
            <div className="n-r upload-row">
              {photo ? <Avatar initials={persona.initials} photo={persona.photo} size={56} /> : <span className="n-ic blue"><Icon name="doc" /></span>}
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
          <Button ref={addRef} icon={photo ? 'photo' : 'doc'} onClick={() => setFile(def.sampleFileName)}>{t(photo ? 'Dodaj zdjęcie' : 'Dodaj plik')}</Button>
        )}
      </StepFooter>
    </>
  );
}
