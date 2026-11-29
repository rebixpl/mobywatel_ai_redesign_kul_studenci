import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { Bg, Bullet, C, CLAMP, Clip, FONT, H, Kicker, Logo, OUT, P, Phone, Rise, Scene, Shot, Sub } from "./ui";

export const FPS = 30;
const s = (sec: number) => Math.round(sec * FPS);

const VO: Record<string, string> = {
  "01": "Urzędowe pismo potrafi zepsuć dzień. A gdyby aplikacja sama powiedziała, co trzeba zrobić, i pomogła to załatwić?",
  "02": "To nasz pomysł na mObywatela. Zaczyna się od ekranu Dziś. Zamiast listy usług widzisz jedną sprawę: co przyszło, ile zostało czasu i co zrobić dalej. Niżej czekają najbliższe terminy.",
  "03a": "Przygotowaliśmy sześć osób i sześć życiowych sytuacji.",
  "03b": "Marta odpowiada na wezwanie urzędu skarbowego.",
  "03c": "Jan wyjaśnia fakturę w rozliczeniu VAT.",
  "03d": "Ewie kończy się dowód osobisty.",
  "03e": "Kacper płaci mandat.",
  "03f": "Zuzanna potrzebuje zaświadczenia o niekaralności.",
  "03g": "A Bartek zakłada profil kandydata na kierowcę.",
  "04": "Każda sprawa to kilka prostych pytań, jedno na ekran. Aplikacja sama znajduje dane w rejestrach i pokazuje, skąd je ma. Na końcu sprawdzasz całość, zatwierdzasz przytrzymaniem i śledzisz, na jakim etapie jest sprawa.",
  "05": "Tę samą sprawę można załatwić w rozmowie. Asystent pyta, podpowiada i przygotowuje pismo, ale niczego nie wysyła bez Twojej zgody. Odpowiada też po ukraińsku i po angielsku.",
  "06": "A jeśli wolisz mówić, wystarczy głos. To nagranie z prawdziwego telefonu.",
  "07": "Dokumenty są zawsze pod ręką: dowód, prawo jazdy, pojazdy. Kartę można odwrócić, pokazać kod QR albo ułożyć we własnej kolejności.",
  "08": "W Usługach na górze jest to, co dotyczy właśnie Ciebie. W Skrzynce pisma do odpowiedzi stoją najwyżej, a resztę archiwizujesz jednym gestem.",
  "09": "To aplikacja dla każdego: ciemny motyw, większy tekst, wysoki kontrast i trzy języki.",
  "10": "Asystenta sprawdziliśmy z polskim modelem Bielik. Głos zapewnia ElevenLabs, firma założona przez Polaków. Nad całością czuwa blisko siedemset testów automatycznych.",
  "11": "Prototyp działa od razu w przeglądarce, bez logowania. mObywatel, który odzywa się pierwszy. Zespół studentów KUL.",
};
const VO_DUR: Record<string, number> = { "01": 7.11, "02": 13.51, "03a": 3.9, "03b": 2.88, "03c": 2.6, "03d": 2.37, "03e": 1.49, "03f": 3.34, "03g": 3.02, "04": 15.23, "05": 11.94, "06": 5.02, "07": 10.91, "08": 8.92, "09": 6.41, "10": 11.19, "11": 7.24 };

// Lektor z napisami; zdania pokazują się po kolei, proporcjonalnie do długości. `at` w sekundach od początku sceny.
const Say: React.FC<{ id: string; at?: number }> = ({ id, at = 0.3 }) => {
  const parts = VO[id]!.match(/[^.?!:]+[.?!:]+/g)!.map((x) => x.trim());
  const dur = VO_DUR[id]!;
  const total = parts.reduce((a, x) => a + x.length + 8, 0);
  let t = 0;
  return (
    <>
      <Sequence from={s(at)} durationInFrames={s(dur + 0.25)} layout="none" name={`Lektor ${id}`}>
        <Audio src={staticFile(`audio/vo${id}.mp3`)} volume={1} />
      </Sequence>
      {parts.map((text, i) => {
        const from = t;
        const d = ((text.length + 8) / total) * dur;
        t += d;
        return (
          <Sequence key={i} from={s(at + from)} durationInFrames={s(d + (i === parts.length - 1 ? 0.3 : 0))} layout="none" name={`Napis ${id}.${i + 1}`}>
            <Sub text={text} />
          </Sequence>
        );
      })}
    </>
  );
};

const Split: React.FC<{ left: React.ReactNode; right: React.ReactNode; gap?: number }> = ({ left, right, gap = 110 }) => (
  <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap, padding: "0 120px 130px" }}>
    {left}
    {right}
  </AbsoluteFill>
);
const Col: React.FC<{ w?: number; children: React.ReactNode }> = ({ w = 760, children }) => <div style={{ width: w, display: "flex", flexDirection: "column", gap: 30 }}>{children}</div>;

// Telefon, który wjeżdża od dołu i lekko się unosi.
const FloatPhone: React.FC<{ delay?: number; w?: number; tilt?: number; children: React.ReactNode }> = ({ delay = 0, w = 372, tilt = 0, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const d = delay * fps;
  return (
    <div style={{ perspective: 2200 }}>
      <div
        style={{
          opacity: interpolate(frame, [d, d + 12], [0, 1], CLAMP),
          translate: interpolate(frame, [d, d + 30], ["0px 140px", "0px 0px"], { ...CLAMP, easing: OUT }),
          transform: `rotateY(${tilt * interpolate(frame, [d, d + 40], [2.2, 1], CLAMP)}deg) translateY(${Math.sin((frame + d) / 38) * 6}px)`,
        }}
      >
        <Phone w={w}>{children}</Phone>
      </div>
    </div>
  );
};

/* 1. Otwarcie: plansza tytułowa, potem nagranie z telefonu (bez tekstu) */
const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Scene>
      <Sequence from={s(3.9)} name="Nagranie z telefonu">
        <AbsoluteFill style={{ background: "#000" }}>
          <Video src={staticFile("phone/teaser.mp4")} muted style={{ position: "absolute", inset: -80, width: 2080, height: 1240, objectFit: "cover", filter: "blur(50px) brightness(.55)" }} />
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 562, height: 1000, borderRadius: 46, overflow: "hidden", boxShadow: "0 50px 120px rgba(0,0,0,.6)", scale: interpolate(frame, [s(3.9), s(9.6)], [1, 1.05], { ...CLAMP, output: "perceptual-scale" }) }}>
              <Video src={staticFile("phone/teaser.mp4")} muted style={{ width: 562, height: 1000, objectFit: "cover" }} />
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      </Sequence>
      <AbsoluteFill style={{ opacity: interpolate(frame, [s(3.9), s(4.4)], [1, 0], CLAMP) }}>
        <Bg dark />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 34 }}>
          <Rise delay={0.2}><Logo size={170} /></Rise>
          <Rise delay={0.45}><H light size={130}>mObywatel</H></Rise>
          <Rise delay={0.8}><P light size={46}>który odzywa się pierwszy</P></Rise>
          <Rise delay={1.4} style={{ marginTop: 30 }}><Kicker light>Koncepcja zespołu studentów KUL · mObywatel Challenge</Kicker></Rise>
        </AbsoluteFill>
      </AbsoluteFill>
    </Scene>
  );
};

/* 2. Ekran Dziś */
const Today: React.FC = () => (
  <Scene>
    <Bg />
    <Split
      left={
        <Col>
          <Rise><Kicker>Ekran „Dziś”</Kicker></Rise>
          <Rise delay={0.2}><H>Jedna sprawa zamiast listy usług</H></Rise>
          <div style={{ display: "flex", flexDirection: "column", gap: 22, marginTop: 14 }}>
            <Bullet at={5.2} n="1">Co przyszło i od kogo</Bullet>
            <Bullet at={7.2} n="2">Ile zostało czasu</Bullet>
            <Bullet at={8.6} n="3">Co zrobić dalej</Bullet>
            <Bullet at={11.0} n="4">Najbliższe terminy</Bullet>
          </div>
        </Col>
      }
      right={<FloatPhone delay={0.3} tilt={-7}><Clip name="today" /></FloatPhone>}
    />
    <Say id="02" at={0.5} />
  </Scene>
);

/* 3. Sześć osób */
const PEOPLE = [
  { id: "marta", name: "Marta", city: "Warszawa", what: "Odpowiedź na wezwanie urzędu skarbowego", vo: "03b" },
  { id: "jan", name: "Jan", city: "Kraków", what: "Wyjaśnienia w sprawie VAT", vo: "03c" },
  { id: "ewa", name: "Ewa", city: "Lublin", what: "Wniosek o nowy dowód osobisty", vo: "03d" },
  { id: "kacper", name: "Kacper", city: "Gdańsk", what: "Zapłata mandatu", vo: "03e" },
  { id: "zuzanna", name: "Zuzanna", city: "Poznań", what: "Zaświadczenie o niekaralności", vo: "03f" },
  { id: "bartek", name: "Bartek", city: "Wrocław", what: "Profil kandydata na kierowcę", vo: "03g" },
];
const P_INTRO = 4.3, P_EACH = 4.5;
const PeopleIntro: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 70 }}>
      <Rise><Kicker>Scenariusze</Kicker></Rise>
      <Rise delay={0.15} style={{ marginTop: 14 }}><H size={68}>Sześć osób, sześć życiowych spraw</H></Rise>
    </AbsoluteFill>
    <AbsoluteFill style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "center", gap: 34, top: 300 }}>
      {PEOPLE.map((p, i) => (
        <Rise key={p.id} delay={0.3 + i * 0.12} y={160}>
          <Phone w={232}><Shot name={`today-${p.id}`} /></Phone>
        </Rise>
      ))}
    </AbsoluteFill>
    <Say id="03a" at={0.3} />
  </AbsoluteFill>
);
const Person: React.FC<{ i: number }> = ({ i }) => {
  const p = PEOPLE[i]!;
  const flip = i % 2 === 1;
  const text = (
    <Col w={720}>
      <Rise><div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <Img src={staticFile(`img/${p.id}.jpg`)} style={{ width: 132, height: 132, borderRadius: 66, objectFit: "cover", border: `5px solid ${C.white}`, boxShadow: "0 16px 40px -12px rgba(40,10,30,.4)" }} />
        <div>
          <H size={92}>{p.name}</H>
          <P size={32}>{p.city}</P>
        </div>
      </div></Rise>
      <Rise delay={0.25}><div style={{ fontFamily: FONT, fontSize: 46, lineHeight: 1.2, fontWeight: 650, color: C.ruby }}>{p.what}</div></Rise>
      <Rise delay={0.4}><div style={{ display: "flex", gap: 10 }}>{PEOPLE.map((_, k) => <div key={k} style={{ width: k === i ? 54 : 14, height: 14, borderRadius: 7, background: k === i ? C.ruby : "rgba(122,22,56,.22)" }} />)}</div></Rise>
    </Col>
  );
  const phone = <FloatPhone tilt={flip ? 7 : -7}><Clip name={`p-${p.id}`} /></FloatPhone>;
  return (
    <Scene fade={7}>
      <Split left={flip ? phone : text} right={flip ? text : phone} />
      <Say id={p.vo} at={0.35} />
    </Scene>
  );
};
const People: React.FC = () => (
  <Scene>
    <Bg />
    <Sequence durationInFrames={s(P_INTRO)} name="Sześć osób: wstęp"><Scene fade={7}><PeopleIntro /></Scene></Sequence>
    {PEOPLE.map((p, i) => (
      <Sequence key={p.id} from={s(P_INTRO + i * P_EACH) - 7} durationInFrames={s(P_EACH) + 7} name={p.name}><Person i={i} /></Sequence>
    ))}
  </Scene>
);

/* 4. Sprawa krok po kroku */
const Flow: React.FC = () => (
  <Scene>
    <Bg />
    <Split
      left={<FloatPhone delay={0.2} tilt={7}><Clip name="flow" /></FloatPhone>}
      right={
        <Col>
          <Rise><Kicker>Sprawa krok po kroku</Kicker></Rise>
          <Rise delay={0.2}><H>Jedno pytanie na ekran</H></Rise>
          <div style={{ display: "flex", flexDirection: "column", gap: 22, marginTop: 14 }}>
            <Bullet at={1.6} n="1">Proste pytania, bez urzędowego języka</Bullet>
            <Bullet at={5.2} n="2">Dane z rejestrów, zawsze ze źródłem</Bullet>
            <Bullet at={8.0} n="3">Sprawdzenie przed wysłaniem</Bullet>
            <Bullet at={10.4} n="4">Zatwierdzenie przytrzymaniem</Bullet>
            <Bullet at={14.2} n="5">Etapy sprawy po wysłaniu</Bullet>
          </div>
        </Col>
      }
    />
    <Say id="04" at={0.6} />
  </Scene>
);

/* 5. Asystent w czacie */
const Tag: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontFamily: FONT, fontSize: 28, fontWeight: 650, color: C.ruby, background: C.white, border: `2px solid ${C.rubySoft}`, borderRadius: 999, padding: "10px 24px", boxShadow: "0 10px 30px -14px rgba(60,10,40,.35)" }}>{children}</div>
);
const Chat: React.FC = () => (
  <Scene>
    <Bg />
    <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 70, padding: "0 90px 130px" }}>
      <Col w={560}>
        <Rise><Kicker>Asystent AI · czat</Kicker></Rise>
        <Rise delay={0.2}><H size={68}>Ta sama sprawa w rozmowie</H></Rise>
        <Rise delay={2.6}><P>Pyta, podpowiada i przygotowuje pismo.</P></Rise>
        <Rise delay={5.6}><P>Niczego nie wysyła bez Twojej zgody.</P></Rise>
        <Rise delay={8.8}><div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}><Tag>Polski</Tag><Tag>Українська</Tag><Tag>English</Tag></div></Rise>
      </Col>
      <FloatPhone delay={0.2} w={356} tilt={-5}><Clip name="chat" rate={1.2} /></FloatPhone>
      <Sequence from={s(4.2)} layout="none" name="Języki"><FloatPhone w={356} tilt={-5}><Clip name="langs" trim={1.6} rate={1.25} /></FloatPhone></Sequence>
    </AbsoluteFill>
    <Say id="05" at={0.6} />
  </Scene>
);

/* 6. Asystent głosowy: nagranie z telefonu */
type Line = { who: "u" | "a"; at: number; to: number; text: string };
const SEGS: { n: number; trim?: number; dur: number; lines: Line[] }[] = [
  { n: 1, trim: 2.0, dur: 3.3, lines: [{ who: "u", at: 1.4, to: 3.3, text: "Pomóż mi załatwić moją sprawę." }] },
  { n: 2, dur: 4.3, lines: [{ who: "a", at: 1.0, to: 2.9, text: "Czy to pismo dotyczy Ciebie i tej ulgi?" }, { who: "u", at: 3.1, to: 4.3, text: "Tak." }] },
  { n: 3, dur: 7.4, lines: [{ who: "a", at: 1.1, to: 4.6, text: "Jedna faktura jest na Jana Kowalskiego. Dołączyć ją?" }, { who: "u", at: 5.3, to: 7.4, text: "Tak, mógłbyś dołączyć." }] },
  { n: 4, dur: 4.7, lines: [{ who: "a", at: 0.5, to: 4.7, text: "W odpowiedzi na wezwanie z dnia 24 listopada 2026 roku przekazuję faktury…" }] },
  { n: 5, dur: 5.7, lines: [{ who: "a", at: 0.8, to: 3.7, text: "Czy treść odpowiedzi jest w porządku?" }, { who: "u", at: 3.9, to: 5.7, text: "Tak, jest w porządku." }] },
  { n: 6, dur: 14.7, lines: [{ who: "a", at: 1.3, to: 5.2, text: "Gotowe do wysłania. Urząd prosi o trzy faktury do ulgi w PIT-37." }, { who: "a", at: 5.3, to: 9.4, text: "Przytrzymaj, żeby podpisać." }] },
  { n: 7, trim: 0.85, dur: 9.95, lines: [{ who: "a", at: 0.15, to: 6.5, text: "Wysłane. Numer nadania ED-2026-7253." }, { who: "u", at: 7.45, to: 9.95, text: "Super, dziękuję. Co dalej mam robić?" }] },
  { n: 8, dur: 5.25, lines: [{ who: "a", at: 0.6, to: 5.25, text: "Teraz nie musisz nic robić. Powiadomimy Cię, gdy urząd potwierdzi odbiór." }] },
  { n: 9, dur: 2.8, lines: [] },
];
const V_INTRO = 5.6;
const V_TOTAL = V_INTRO + SEGS.reduce((a, x) => a + x.dur, 0);
const STEPS = [
  { seg: 0, label: "Prośba głosem" },
  { seg: 1, label: "Pytania asystenta" },
  { seg: 3, label: "Treść pisma" },
  { seg: 5, label: "Podpis i Face ID" },
  { seg: 6, label: "Wysłane" },
];
const Bubble: React.FC<{ line: Line }> = ({ line }) => {
  const frame = useCurrentFrame();
  const me = line.who === "u";
  return (
    <div style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: 760, opacity: interpolate(frame, [0, 6], [0, 1], CLAMP), translate: interpolate(frame, [0, 12], ["0px 26px", "0px 0px"], { ...CLAMP, easing: OUT }) }}>
      <div style={{ fontFamily: FONT, fontSize: 22, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", color: "rgba(255,255,255,.6)", marginBottom: 8, textAlign: me ? "right" : "left" }}>{me ? "Użytkownik" : "Asystent"}</div>
      <div style={{ fontFamily: FONT, fontSize: 42, lineHeight: 1.25, fontWeight: 600, color: me ? C.white : C.ink, background: me ? C.ruby : C.white, padding: "22px 30px", borderRadius: 30, borderBottomRightRadius: me ? 8 : 30, borderBottomLeftRadius: me ? 30 : 8, boxShadow: "0 20px 50px -20px rgba(0,0,0,.6)" }}>{line.text}</div>
    </div>
  );
};
const VoiceSteps: React.FC<{ starts: number[] }> = ({ starts }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS - V_INTRO;
  return (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
      {STEPS.map((st, i) => {
        const on = t >= starts[st.seg]!;
        const next = STEPS[i + 1];
        const now = on && (!next || t < starts[next.seg]!);
        return <div key={st.label} style={{ fontFamily: FONT, fontSize: 24, fontWeight: 650, padding: "9px 20px", borderRadius: 999, color: now ? C.ruby : "#fff", background: now ? "#fff" : "rgba(255,255,255,.14)", opacity: on ? 1 : 0.45 }}>{st.label}</div>;
      })}
    </div>
  );
};
const Voice: React.FC = () => {
  const frame = useCurrentFrame();
  const starts: number[] = [];
  SEGS.reduce((a, x) => (starts.push(a), a + x.dur), 0);
  return (
    <Scene>
      <AbsoluteFill style={{ background: "#120812" }}>
        <Video src={staticFile("phone/demo_5.mp4")} muted loop style={{ position: "absolute", inset: -80, width: 2080, height: 1240, objectFit: "cover", filter: "blur(60px) brightness(.45) saturate(1.2)" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 90, paddingBottom: 30 }}>
        <div style={{ width: 546, height: 970, borderRadius: 46, overflow: "hidden", position: "relative", background: "#000", boxShadow: "0 50px 120px rgba(0,0,0,.65)", flexShrink: 0 }}>
          <Sequence durationInFrames={s(V_INTRO)} layout="none"><Video src={staticFile("phone/demo_1.mp4")} muted playbackRate={0.36} style={{ position: "absolute", width: 546, height: 970, objectFit: "cover" }} /></Sequence>
          {SEGS.map((g, i) => (
            <Sequence key={g.n} from={s(V_INTRO + starts[i]!)} durationInFrames={s(g.dur)} layout="none" name={`Nagranie ${g.n}`}>
              <Video src={staticFile(`phone/demo_${g.n}.mp4`)} trimBefore={s(g.trim ?? 0)} volume={g.n === 9 ? 0 : 1} style={{ position: "absolute", width: 546, height: 970, objectFit: "cover", scale: i % 2 ? 1.05 : 1 }} />
            </Sequence>
          ))}
        </div>
        <div style={{ width: 900, height: 900, display: "flex", flexDirection: "column", gap: 26 }}>
          <Rise><Kicker light>Asystent głosowy</Kicker></Rise>
          <Rise delay={0.2}><H light size={70}>Wystarczy powiedzieć</H></Rise>
          <Rise delay={0.5}><P light size={30}>Nagranie z prawdziwego telefonu · mowa: ElevenLabs</P></Rise>
          <Rise delay={V_INTRO - 0.4} style={{ marginTop: 6 }}><VoiceSteps starts={starts} /></Rise>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 28, position: "relative" }}>
            {SEGS.map((g, i) => g.lines.map((l, k) => (
              <Sequence key={g.n + l.text} from={s(V_INTRO + starts[i]! + l.at)} durationInFrames={s((g.lines.slice(k + 1).find((x) => x.who === l.who)?.at ?? g.dur) - l.at)} layout="none">
                <AbsoluteFill style={{ justifyContent: l.who === "u" ? "flex-end" : "flex-start", paddingTop: 40, paddingBottom: 70, display: "flex", flexDirection: "column" }}><Bubble line={l} /></AbsoluteFill>
              </Sequence>
            )))}
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: interpolate(frame, [s(V_INTRO - 0.5), s(V_INTRO)], [0, 0], CLAMP) }} />
      <Say id="06" at={0.4} />
    </Scene>
  );
};

/* 7. Dokumenty i kod QR */
const Docs: React.FC = () => (
  <Scene>
    <Bg />
    <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 70, padding: "0 90px 130px" }}>
      <FloatPhone delay={0.2} w={356} tilt={6}><Clip name="docs" trim={0.4} rate={1.35} /></FloatPhone>
      <Col w={600}>
        <Rise><Kicker>Dokumenty</Kicker></Rise>
        <Rise delay={0.2}><H size={70}>Zawsze pod ręką</H></Rise>
        <div style={{ display: "flex", flexDirection: "column", gap: 20, marginTop: 10 }}>
          <Bullet at={1.6}>mDowód, prawo jazdy, pojazdy</Bullet>
          <Bullet at={6.0}>Kod QR na odwrocie karty</Bullet>
          <Bullet at={8.6}>Własna kolejność kart</Bullet>
        </div>
      </Col>
      <FloatPhone delay={0.6} w={356} tilt={-6}><Clip name="qr" trim={3.4} end /></FloatPhone>
    </AbsoluteFill>
    <Say id="07" at={0.6} />
  </Scene>
);

/* 8. Usługi i Skrzynka */
const Label: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ fontFamily: FONT, fontSize: 34, fontWeight: 700, color: C.ink, textAlign: "center", marginTop: 20 }}>{children}</div>;
const ServicesInbox: React.FC = () => (
  <Scene>
    <Bg />
    <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 80, padding: "0 90px 130px" }}>
      <div><FloatPhone delay={0.2} w={340} tilt={6}><Clip name="services" /></FloatPhone><Label>Usługi</Label></div>
      <Col w={600}>
        <Rise><Kicker>Usługi i Skrzynka</Kicker></Rise>
        <Rise delay={0.2}><H size={66}>Najpierw to, co dotyczy Ciebie</H></Rise>
        <Rise delay={4.6}><P>Pisma do odpowiedzi na górze, z terminem. Reszta do archiwum jednym gestem.</P></Rise>
      </Col>
      <div><FloatPhone delay={0.5} w={340} tilt={-6}><Shot name="inbox-start" /><Sequence from={s(2.6)} layout="none" name="Skrzynka"><Clip name="inbox" /></Sequence></FloatPhone><Label>Skrzynka</Label></div>
    </AbsoluteFill>
    <Say id="08" at={0.6} />
  </Scene>
);

/* 9. Dostępność */
const MODES: { shot: string; label: string; bar?: string; ink?: string }[] = [
  { shot: "mode-dark", label: "Ciemny motyw", bar: "#0F1020", ink: "#F2F3FA" },
  { shot: "mode-large", label: "Większy tekst" },
  { shot: "mode-contrast", label: "Wysoki kontrast", bar: "#FFFFFF", ink: "#000" },
  { shot: "mode-uk", label: "Українська" },
  { shot: "mode-en", label: "English" },
];
const Access: React.FC = () => (
  <Scene>
    <Bg dark />
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 54 }}>
      <Rise><Kicker light>Dostępność</Kicker></Rise>
      <Rise delay={0.15} style={{ marginTop: 10 }}><H light size={64}>Aplikacja dla każdego</H></Rise>
    </AbsoluteFill>
    <AbsoluteFill style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "center", gap: 28, top: 200 }}>
      <Rise delay={0.3} y={120}>
        <Phone w={250}><Clip name="settings" trim={0.6} rate={1.35} /></Phone>
        <div style={{ fontFamily: FONT, fontSize: 28, fontWeight: 700, color: "#fff", textAlign: "center", marginTop: 16 }}>Ustawienia w profilu</div>
      </Rise>
      {MODES.map((m, i) => (
        <Rise key={m.shot} delay={1.0 + i * 0.7} y={120}>
          <Phone w={250} bar={m.bar} barInk={m.ink}><Shot name={m.shot} /></Phone>
          <div style={{ fontFamily: FONT, fontSize: 28, fontWeight: 700, color: "#fff", textAlign: "center", marginTop: 16 }}>{m.label}</div>
        </Rise>
      ))}
    </AbsoluteFill>
    <Say id="09" at={0.5} />
  </Scene>
);

/* 10. Technologie */
const Card: React.FC<{ delay: number; big: string; title: string; text: string }> = ({ delay, big, title, text }) => (
  <Rise delay={delay} y={70}>
    <div style={{ width: 560, height: 480, background: C.white, borderRadius: 40, padding: 44, boxShadow: "0 40px 80px -40px rgba(60,10,40,.45)", display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ fontFamily: FONT, fontSize: 84, fontWeight: 800, letterSpacing: -2, color: C.ruby, lineHeight: 1 }}>{big}</div>
      <div style={{ fontFamily: FONT, fontSize: 40, fontWeight: 700, color: C.ink, lineHeight: 1.15 }}>{title}</div>
      <div style={{ fontFamily: FONT, fontSize: 30, lineHeight: 1.35, color: C.mut }}>{text}</div>
    </div>
  </Rise>
);
const Tech: React.FC = () => (
  <Scene>
    <Bg />
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 80 }}>
      <Rise><Kicker>Pod maską</Kicker></Rise>
      <Rise delay={0.15} style={{ marginTop: 10 }}><H size={66}>Polskie technologie i solidne podstawy</H></Rise>
    </AbsoluteFill>
    <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 40, top: 70 }}>
      <Card delay={0.7} big="Bielik" title="Polski model językowy" text="Asystent sprawdzony w 100 pytaniach dla sześciu osób. Model podłącza się w panelu demonstracji." />
      <Card delay={4.0} big="ElevenLabs" title="Rozmowa głosem" text="Rozpoznawanie mowy i głos asystenta od firmy założonej przez Polaków." />
      <Card delay={7.6} big="679" title="testów automatycznych" text="React i TypeScript. Bez połączenia z modelem asystent odpowiada z przygotowanych scenariuszy." />
    </AbsoluteFill>
    <Say id="10" at={0.6} />
  </Scene>
);

/* 11. Zakończenie */
const Outro: React.FC = () => (
  <Scene>
    <Bg dark />
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 30, paddingBottom: 60 }}>
      <Rise delay={0.1}><Logo size={150} /></Rise>
      <Rise delay={0.3}><H light size={112}>mObywatel</H></Rise>
      <Rise delay={0.6}><P light size={44}>który odzywa się pierwszy</P></Rise>
      <Rise delay={1.4} style={{ marginTop: 26 }}><div style={{ fontFamily: FONT, fontSize: 34, fontWeight: 650, color: C.ruby, background: "#fff", borderRadius: 999, padding: "16px 36px" }}>rebixpl.github.io/mobywatel_ai_redesign_kul_studenci</div></Rise>
      <Rise delay={2.0}><P light size={30}>Działa w przeglądarce, bez logowania</P></Rise>
      <Rise delay={4.6} style={{ marginTop: 20 }}><Kicker light>Zespół studentów KUL · mObywatel Challenge 2026</Kicker></Rise>
    </AbsoluteFill>
    <Say id="11" at={0.5} />
  </Scene>
);

const X = 10; // zakładka przenikania scen, klatki
const SCENES: { name: string; dur: number; el: React.ReactNode }[] = [
  { name: "Otwarcie", dur: 9.6, el: <Intro /> },
  { name: "Dziś", dur: 14.8, el: <Today /> },
  { name: "Sześć osób", dur: P_INTRO + PEOPLE.length * P_EACH + 0.2, el: <People /> },
  { name: "Sprawa krok po kroku", dur: 19.2, el: <Flow /> },
  { name: "Czat", dur: 18.2, el: <Chat /> },
  { name: "Głos", dur: V_TOTAL + 0.3, el: <Voice /> },
  { name: "Dokumenty", dur: 13.6, el: <Docs /> },
  { name: "Usługi i Skrzynka", dur: 11.0, el: <ServicesInbox /> },
  { name: "Dostępność", dur: 9.4, el: <Access /> },
  { name: "Technologie", dur: 12.6, el: <Tech /> },
  { name: "Zakończenie", dur: 9.6, el: <Outro /> },
];
const STARTS: number[] = [];
SCENES.reduce((a, x) => (STARTS.push(a), a + s(x.dur) - X), 0);
export const TOTAL = STARTS.at(-1)! + s(SCENES.at(-1)!.dur);
const VOICE_FROM = STARTS[5]!, VOICE_TO = STARTS[6]!;

const Music: React.FC = () => (
  <Audio
    src={staticFile("audio/music.mp3")}
    volume={(f) => {
      const duck = interpolate(f, [VOICE_FROM + s(V_INTRO) - 20, VOICE_FROM + s(V_INTRO), VOICE_TO - 10, VOICE_TO + 20], [1, 0.3, 0.3, 1], CLAMP);
      const edge = interpolate(f, [0, 30, TOTAL - 75, TOTAL - 5], [0, 1, 1, 0], CLAMP);
      return 0.2 * duck * edge;
    }}
  />
);

export const Film: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {SCENES.map((sc, i) => (
      <Sequence key={sc.name} from={STARTS[i]!} durationInFrames={s(sc.dur)} name={sc.name}>{sc.el}</Sequence>
    ))}
    <Music />
  </AbsoluteFill>
);
