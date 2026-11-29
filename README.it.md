# Livius Chat

Chat, vocale, dirette, una piazza 3D e giochi tra amici. Per Windows, Linux, Android e browser.

Simile a Discord, ma senza server centrale: i dispositivi si collegano direttamente (peer-to-peer). Nessun account.

[![Guarda il video](docs/poster-it.jpg)](https://livius0.github.io/livius-chat/?lang=it)

*Video: [Italiano](docs/demo-it.mp4) · [English](docs/demo.mp4)*

*English version: [README.md](README.md)*

## Cosa puoi fare

**Gruppi e chat**
- Gruppi con canali di testo e vocali
- Si entra con un codice o un file di invito
- Risposte, @menzioni, reazioni, emoji, messaggi fissati, ricerca
- Condivisione di file
- Stato con messaggio personale, notifiche e contatori dei non letti

**Voce e video**
- Vocale con riduzione del rumore e cancellazione dell'eco
- Push-to-talk, volume per persona, ping di ogni membro
- Condivisione dello schermo o di una finestra fino a 1080p a 60 fps, con l'audio di un solo programma
- Webcam con sfondo sfocato o personalizzato, a riquadri come in una videochiamata
- La qualità si adatta alla connessione, così le dirette restano fluide anche con poca banda in uscita
- Soundboard condivisa

**Livius Plaza**
- Una piazza 3D dove tutto il gruppo può camminare insieme
- Panchine, un bar, cani da accarezzare, gente che passa
- Mosse, oggetti e un avatar da cambiare quando vuoi

**Giochi**
- Livius City: un gioco da tavolo per tutta la piazza
- Arcade: tiro al bersaglio, zombie, bombe e un gioco di disegno
- Casinò: roulette, slot, blackjack e ruota, solo con i LiviusPoints
- Il Mostro e altri giochi di gruppo

**LiviusPoints e cosmetici**
- Punti ogni giorno e giocando
- Si spendono nel Livius Shop: cornici del profilo, banner, cappelli, giacche e mosse
- Non si comprano e non hanno valore in denaro

**Amici**
- Codice amico personale
- Chat e chiamate private che squillano come una telefonata
- I messaggi arrivano anche se l'amico è offline

**Gruppi e dispositivi**
- Host automatico: se l'host esce, un altro prende il suo posto
- Ruoli: proprietario, moderatori, membri
- PC e telefono sullo stesso account, sempre sincronizzati

**Lingue**: italiano, inglese e spagnolo.

## Discord vs Livius Chat

| | Discord | Livius Chat |
|---|---|---|
| Server | Centrali | Nessuno, peer-to-peer |
| Account | Email e password | Solo un nome |
| Messaggi | Sui server | Sui dispositivi dei membri |
| Giochi | Esterni | Integrati |

Progetto indipendente, non affiliato a Discord. Grafica e suoni originali.

## Installazione

- **Windows**: `livius-chat.exe`
- **Linux**: `livius-chat-linux` (rendilo eseguibile con `chmod +x`)
- **Android**: `livius-chat.apk` (Android 9+)
- **Web**: [livius0.github.io/livius-web](https://livius0.github.io/livius-web/), senza installare niente

I file sono nelle [Release](../../releases/latest).

La versione web funziona meglio con **Chrome** o **Edge**, webcam e condivisione schermo comprese. Con Firefox puoi scrivere, parlare e guardare gli altri, ma non mandare la tua webcam o il tuo schermo. Dai browser del telefono non si può condividere lo schermo: usa l'app Android.

## Tecnica

**Linguaggio**: Rust.
**Librerie principali**: egui/eframe (interfaccia), iroh e iroh-gossip (rete), Opus (voce), H.264 (video), RNNoise (rumore).

**Rete**
- Ogni dispositivo ha una propria identità, generata in locale.
- Collegamenti diretti e cifrati (QUIC). Se non è possibile, passa da un relay che vede solo dati cifrati.
- Il codice del gruppo serve a trovare chi è online. Non esiste un elenco centrale dei gruppi.
- I messaggi sono firmati da chi li scrive.
- Lo stato del gruppo è copiato su ogni membro, così l'host può cambiare senza perdere nulla.

**Cosa viaggia e come**

| Cosa | Come |
|---|---|
| Messaggi e reazioni | A tutto il gruppo, firmati |
| Voce | Diretta tra i membri |
| Schermo e webcam | H.264 diretto a chi guarda, con i pezzi persi rimandati e la qualità adattata alla rete |
| File e suoni | Dal mittente, verificati con hash |
| Messaggi ad amici offline | Cifrati, letti alla riapertura |

**Profilo**
- Il profilo resta sul dispositivo.
- Per spostarlo, il dispositivo già configurato mostra un codice temporaneo: l'altro lo inserisce e riceve il profilo su un collegamento diretto cifrato.

## Idee e consigli

Idee e suggerimenti sono benvenuti: apri una [issue](../../issues) o una discussione.
