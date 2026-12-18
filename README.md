# No judgement-Avatar

**Frag alles, ohne bewertet zu werden.** Eine Web-App, mit der Mitarbeitende in Veränderungsprozessen
Fragen stellen, ohne sich zu schämen: Sie fragen als selbst gebauter Avatar und zeigen pro Frage,
wie sie sich fühlen. Kolleg:innen helfen und bekommen dafür Punkte, Level und Abzeichen. HR sieht
nur anonyme Trends.

## Was die App kann

| Bereich | Funktionen |
|---|---|
| Konto | Einladungslink → Registrierung mit E-Mail + Passwort, Login, Passwort-Reset-Link |
| Avatar | Vogel-Baukasten (8 Vogelarten, Gefieder, Hintergrund, Kopffedern, Extra), Gefühl sichtbar im Gesicht, zufälliger Fantasiename |
| Fragen | Thema, Emotion + Intensität (Avatar zeigt sie), Schutzcheck gegen Hinweise auf die eigene Person |
| Wohin | Öffentliches Board **oder** privat an 1–3 vorgeschlagene Expert:innen (über Themen) |
| Chats | Jede Antwort startet einen 1:1-Chat (mehrere Helfende parallel, aktualisiert sich alle 5 s). Helfende können freigeben. Die fragende Person markiert als beantwortet und wählt den hilfreichsten Chat (+10, alle anderen +5); nur dieser wird danach für alle lesbar |
| Helfen | Punkte, Level, Abzeichen, öffentliches Profil, Feier-Animation bei Frage, Antwort und Abschluss |
| HR | Dashboard: Fragen und Stimmung pro Thema (ab 1 Frage, ohne Texte und Personen) |
| Betrieb | Einladungen, HR-Rollen, Passwort-Links, Themen, Meldungen, Demo-Inhalte an/aus |
| Demo | Nach der Einrichtung automatisch an: Beispiel-Vögel mit Fragen und Chats. Auf offene Beispielfragen antworten sie mit vorgeschriebenen Dialogen (keine KI, 0 €) und schließen die Frage ab. Zählen nie bei HR. Vor dem Pilot im Betrieb ausschalten |

## Lokal starten

Voraussetzung: Node.js 22 oder neuer.

```bash
npm install
SETUP_CODE=irgendwas-langes npm run dev
```

Dann <http://localhost:3000> öffnen. Beim ersten Mal landest du auf `/setup` und legst mit dem
`SETUP_CODE` das Betreiber-Konto an. Lokal braucht es **keine** Datenbank-Installation: Ohne
`DATABASE_URL` läuft eine eingebettete Postgres-Datenbank (PGlite) im Ordner `.data/`.
Zum Zurücksetzen einfach `.data/` löschen.

Nur ausgedachte Testdaten verwenden (z. B. `@test.invalid`-Adressen), keine echten Personendaten.

## Prüfen

```bash
npm test          # automatische Tests (Konten, Kernablauf, Zugriffsschutz, HR, Schutzcheck)
npm run lint
npm run typecheck
npm run build
```

## Auf Railway veröffentlichen

1. In Railway ein Projekt aus diesem GitHub-Repo anlegen.
2. Im selben Projekt **+ New → Database → PostgreSQL** hinzufügen.
3. Beim App-Service unter **Variables** setzen:
   - `DATABASE_URL` = `${{Postgres.DATABASE_URL}}`
   - `SETUP_CODE` = ein langer, zufälliger Code (nur du kennst ihn)
4. Unter **Settings → Networking** eine öffentliche Domain erzeugen.
5. Die Domain öffnen → `/setup` → Betreiber-Konto anlegen → unter **Betrieb** Kolleg:innen einladen.

Build und Start stehen in `railway.json`. Vor jedem Start spielt `scripts/migrate.mjs` neue
Datenbank-Migrationen ein. Jeder Push auf den Hauptbranch wird automatisch neu veröffentlicht.

**Kosten:** Prüfe in Railway, ob dein Plan bzw. Guthaben App + Datenbank abdeckt. Die App ist
sparsam gebaut (ein Dienst, eine Datenbank, keine kostenpflichtigen Fremddienste, keine KI).

## Aufbau des Codes

```
src/
  app/                 Seiten (Next.js App Router) und actions.ts (alle Formular-Aktionen)
    (auth)/            Login, Registrierung, Passwort, Einrichtung
    (app)/             alles nach dem Login (Board, Fragen, Profil, HR, Betrieb …)
  components/          Oberfläche: Avatar.tsx (SVG + Emotionen), Formulare, Karten
  db/                  schema.ts (Tabellen) und index.ts (Verbindung Postgres/PGlite)
  lib/
    services/          die eigentliche Logik, ohne Next.js, daher gut testbar
    privacy.ts         Schutzcheck (hier kann später eine KI andocken)
    gamification.ts    Punkte, Level, Abzeichen an einer Stelle
    emotions.ts        die 6 Emotionen + Farben
    avatar.ts          Bausteine des Avatar-Baukastens
drizzle/               SQL-Migrationen (erzeugt mit npm run db:generate)
tests/                 automatische Tests
```

**Typische Änderungen**
- Neue Avatar-Option: Wert in `lib/avatar.ts` ergänzen und in `components/Avatar.tsx` zeichnen.
- Punkte/Level/Abzeichen anpassen: `lib/gamification.ts` (Vergabe in `lib/services/badges.ts`).
- Datenbank ändern: `src/db/schema.ts` bearbeiten, dann `npm run db:generate` und die neue
  Datei in `drizzle/` mit committen.

## Datenschutz – was die App speichert

E-Mail, Passwort (nur als Hash), Avatar, Fantasiename, Rollen, Themen, Fragen mit Emotion,
Antworten/Chats, Punkte, Abzeichen und Meldungen (ohne Melder:in).

- Kolleg:innen und HR sehen nie E-Mail-Adressen; HR sieht keine Fragen-Texte.
- In der Datenbank ist hinterlegt, welches Konto welche Frage gestellt hat (nötig für Punkte und
  „Hat mir geholfen“). Wer Zugriff auf die Datenbank hat, könnte das technisch einsehen. Das sollte
  den Teilnehmenden offen gesagt werden.
- Bei kleinen Teams kann HR einzelne Fragen eventuell zuordnen, weil das Dashboard ab 1 Frage zählt.
- Keine Geheimnisse ins Repo: echte Werte nur in Railway-Variablen (siehe `.env.example`).
