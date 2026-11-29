# Film prezentujący prototyp

Kod filmu do zgłoszenia mObywatel Challenge. Nagrania, dźwięk i gotowy plik MP4 nie są w repozytorium (za duże).

- `wideo/` – projekt Remotion. Sceny i oś czasu: `src/Film.tsx`, ramka telefonu i napisy: `src/ui.tsx`. Materiały leżą w `wideo/public/` (`app/` ekrany, `phone/` nagrania z telefonu, `audio/` lektor i muzyka, `img/`).
- `capture/` – nagrywanie ekranów prototypu z Chrome do `wideo/public/app`.

## Odtworzenie

1. W `nasz_redesign/prototyp`: `npm run build`, potem `npx vite preview --port 4179`.
2. W `film/capture`: `npm i`, potem `node shots.mjs` (albo `node shots.mjs flow chat`).
3. Lektor (ElevenLabs, głos Sarah, `eleven_multilingual_v2`) i muzyka: teksty są w `VO` w `src/Film.tsx`; pliki `voNN.mp3` i `music.mp3` trafiają do `wideo/public/audio`.
4. W `film/wideo`: `npm i`, podgląd `npx remotion studio`, render `npx remotion render Film out/mobywatel-film.mp4 --crf=17`.
