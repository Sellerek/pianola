# Pianola

Nauka gry na prawdziwym keyboardzie dla dzieci. Aplikacja słucha przez mikrofon i czeka na właściwy klawisz.
Statyczna strona bez backendu; dźwięk z mikrofonu jest analizowany tylko w przeglądarce.

- Lokalnie: `python3 -m http.server 8080`, potem http://localhost:8080 (mikrofon wymaga localhost albo HTTPS).
- Gracze: profile, PIN rodzica i postępy są tylko w pamięci przeglądarki; `profiles.js` robi kod przeniesienia.
- Testy: `node test/profiles.js` i `node test/unit.js` (takty, melodia „Cichej nocy”, wykrywanie dźwięków).
- Nowa piosenka: dopisz ją w `songs.js`; każda fraza i całość dostaje kolejnego zwierzaka z `art.js`.
- Biblioteki: VexFlow (MIT), font Baloo 2 (OFL), w `vendor/`.
