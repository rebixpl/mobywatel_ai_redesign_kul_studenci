import { normalize } from '../lib/text';
import type { ChatMessage } from '../state/types';
import { replyLanguage } from './language';
import type { AssistantInput, AssistantReply } from './types';

export function isEmergencyMessage(message?: ChatMessage) {
  if (message?.role !== 'assistant') return false;
  // Poprzednie wersje zapisywały porady alarmowe wyłącznie jako tekst.
  return message.emergency === true || /\b112\b/.test(message.text) && /zadzwoń|call|зателефонуйте/iu.test(message.text);
}

const nextSteps = {
  unable: {
    pl: 'Jeśli możesz bezpiecznie napisać do zaufanej osoby, wyślij jej swoją lokalizację i poproś, żeby wezwała pomoc w Twoim imieniu. Jeśli ktoś jest obok i możesz się do niego bezpiecznie zwrócić, pokaż mu tę wiadomość.',
    en: 'If it’s safe to message someone you trust, send them your location and ask them to call for help on your behalf. If someone nearby can help safely, you can show them this message.',
    uk: 'Якщо безпечно написати людині, якій ви довіряєте, надішліть їй своє місцезнаходження і попросіть викликати допомогу. Якщо поруч є людина, до якої безпечно звернутися, покажіть їй це повідомлення.',
  },
  called: {
    pl: 'Czy operator potwierdził przyjęcie zgłoszenia? Jeśli tak, postępuj zgodnie z jego wskazówkami i zostaw telefon dostępny na wypadek, gdyby służby oddzwoniły.',
    en: 'Did the operator confirm they received your report? If so, follow their instructions and keep your phone available in case they call back.',
    uk: 'Оператор підтвердив, що прийняв повідомлення? Якщо так, виконуйте його вказівки й тримайте телефон вільним, щоб служби могли передзвонити.',
  },
  operator: {
    pl: 'Czy nadal masz połączenie? Jeśli tak, powiedz najpierw, gdzie jesteś i co Ci teraz grozi. Jeśli rozmowa się skończyła bez potwierdzenia, a zagrożenie trwa, poproś osobę w pobliżu o wezwanie pomocy, jeśli możesz to zrobić bezpiecznie.',
    en: 'Are you still on the line? If so, tell the operator where you are and what danger you face right now. If the call ended without confirmation and you’re still in danger, ask someone nearby to get help if it’s safe.',
    uk: 'Ви ще на зв’язку? Якщо так, спершу скажіть оператору, де ви і що вам зараз загрожує. Якщо розмова закінчилася без підтвердження й небезпека триває, попросіть когось поруч викликати допомогу, якщо це безпечно.',
  },
};

// Krótkie zgłoszenia trwającego ataku obsługujemy także przy niedostępnym modelu.
export function emergencyReply(input: Pick<AssistantInput, 'text' | 'history' | 'lang'>): AssistantReply | undefined {
  const words = normalize(input.text);
  if (/(?:mnie (?:zamkneli|zamkn[ae]la|zamknal)|(?:zamkneli|zamkn[ae]la|zamknal) mnie|jestem (?:uwiezion[ay]|zamkniet[ay])) w pralce/u.test(words)
    || /(?:locked me in|trapped in|locked in) (?:a |the )?washing machine/u.test(words)
    || /(?:мене (?:замкнули|зачинили)|я (?:замкнений|замкнена)) [ув] пральній машині/u.test(words)) {
    const text = {
      pl: 'Jeśli jesteś w Polsce, zadzwoń pod 112, jeśli możesz bezpiecznie mówić. Podaj adres i powiedz, że jesteś w pralce i nie możesz się wydostać. Jeśli możesz tylko pisać, wyślij lokalizację zaufanej osobie innej niż ta, która Cię zamknęła, i poproś ją o natychmiastowe wezwanie pomocy.',
      en: 'If you are in Poland and can speak safely, call 112. Give your address and tell the operator you are trapped in a washing machine. If you can only text, send your location to someone you trust other than the person who locked you in and ask them to get emergency help now.',
      uk: 'Якщо ви в Польщі й можете безпечно говорити, телефонуйте 112. Назвіть адресу і скажіть, що ви замкнені в пральній машині й не можете вибратися. Якщо можете лише писати, надішліть своє місцезнаходження людині, якій довіряєте, крім тієї, яка вас замкнула, і попросіть негайно викликати допомогу.',
    }[replyLanguage(input)];
    return { text, emergency: true, mode: 'scripted', actions: [], sources: [] };
  }
  let answer: string | undefined;
  if (/\b(?:i(?: am|'m|’m|m) (?:being (?:raped|attacked)|in (?:immediate )?danger)|(?:someone is|he is|she is|they are) (?:raping|attacking) me)\b/u.test(words)) {
    answer = 'If you are in Poland, call 112 now. If you are elsewhere, call the local emergency number. Tell the operator where you are and what is happening. If you can safely get away, move to a safe place.';
  } else if (/(?:мене (?:ґвалтують|гвалтують|б'ють|б’ють)|на мене напали|я в небезпеці)/u.test(words)) {
    answer = 'Якщо ви в Польщі, негайно зателефонуйте на 112. Якщо ви в іншій країні, телефонуйте за місцевим екстреним номером. Скажіть оператору, де ви та що відбувається. Якщо можете безпечно відійти, перейдіть у безпечне місце.';
  } else if (/\b(?:gwalca mnie|mnie gwalca|ktos mnie (?:gwalci|atakuje)|jestem w (?:bezposrednim )?niebezpieczenstwie)\b/u.test(words)) {
    answer = 'Jeśli jesteś w Polsce, zadzwoń teraz pod 112. Jeśli jesteś za granicą, zadzwoń pod miejscowy numer alarmowy. Powiedz operatorowi, gdzie jesteś i co się dzieje. Jeśli możesz bezpiecznie odejść, przejdź w bezpieczne miejsce.';
  }
  if (answer || isEmergencyMessage(input.history.at(-1))) {
    let next: keyof typeof nextSteps | undefined;
    if (/(?:operator|dyspozytor|dispatcher|оператор|диспетчер).*(?:nie chce|odmow|rozlacz|hung up|refus|won[’']?t|не хоче|відмов|поклав)/u.test(words)) next = 'operator';
    else if (/(?:nie moge (?:teraz )?(?:zadzwon|dzwon|dzon|mowic|rozmawiac)|(?:can.?t|cannot|unable to) (?:call|speak|talk)|не можу (?:говорити|зателефонувати|дзвонити))/u.test(words)) next = 'unable';
    else if (!/nie (?:za)?dzw?onil|did(?:n.t| not) call|не (?:дзвони|телефонува)/u.test(words) && /(?:(?:za)?dzw?onil[ae]m|(?:already|just) called|i called|вже (?:дзвони|телефонува))/u.test(words)) next = 'called';
    if (next) return { text: nextSteps[next][replyLanguage(input)], emergency: true, mode: 'scripted', actions: [], sources: [] };
  }
  if (!answer) return;
  return { text: answer, emergency: true, mode: 'scripted', actions: [], sources: [] };
}
