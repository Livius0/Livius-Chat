# Livius Chat

Chat, voice, streaming, a 3D plaza and games with friends. For Windows, Linux, Android and the web.

Similar to Discord, but with no central server: devices connect directly to each other (peer-to-peer). No account needed.

[![Watch the video](docs/poster.jpg)](https://livius0.github.io/livius-chat/)

*Video: [English](docs/demo.mp4) · [Italiano](docs/demo-it.mp4)*

*Versione italiana: [README.it.md](README.it.md)*

## Features

**Groups and chat**
- Groups with text and voice channels
- Join with a code or an invite file
- Replies, @mentions, reactions, emoji, pinned messages, search
- File sharing
- Status with a custom message, notifications and unread badges

**Voice and video**
- Voice chat with noise suppression and echo cancellation
- Push-to-talk, per-user volume, ping of every member
- Screen or window sharing up to 1080p at 60 fps, with the audio of a single app
- Webcam with blurred or custom background, shown in tiles like a video call
- Quality adapts to your connection, so streams stay smooth even on a slow upload
- Shared soundboard

**Livius Plaza**
- A 3D plaza where everyone in the group can walk around together
- Benches, a bar, dogs to pet, people passing by
- Moves, items and an avatar you can change whenever you want

**Games**
- Livius City: a board game for the whole plaza
- Arcade: shooting gallery, zombies, bombs and a drawing game
- Casino: roulette, slots, blackjack and the wheel, played only with LiviusPoints
- The Monster and other group games

**LiviusPoints and cosmetics**
- Points every day and by playing
- Spend them in the Livius Shop: profile frames, banners, hats, jackets and moves
- They can't be bought and have no cash value

**Friends**
- Personal friend code
- Private chats and calls that ring like a phone call
- Messages are delivered even if your friend is offline

**Groups and devices**
- Automatic host: if the host leaves, someone else takes over
- Roles: owner, moderators, members
- PC and phone on the same account, kept in sync

**Languages**: English, Italian and Spanish.

## Discord vs Livius Chat

| | Discord | Livius Chat |
|---|---|---|
| Servers | Central | None, peer-to-peer |
| Account | Email and password | Just a name |
| Messages | On the servers | On the members' devices |
| Games | External | Built in |

Independent project, not affiliated with Discord. Original graphics and sounds.

## Install

- **Windows**: `livius-chat.exe`
- **Linux**: `livius-chat-linux` (make it executable with `chmod +x`)
- **Android**: `livius-chat.apk` (Android 9+)
- **Web**: [livius0.github.io/livius-web](https://livius0.github.io/livius-web/), nothing to install

Downloads are in [Releases](../../releases/latest).

The web version works best in **Chrome** or **Edge**, webcam and screen sharing included. In Firefox you can chat, talk and watch the others, but not send your webcam or screen. On phone browsers screen sharing isn't available: use the Android app.

## Technical

**Language**: Rust.
**Main libraries**: egui/eframe (UI), iroh and iroh-gossip (networking), Opus (voice), H.264 (video), RNNoise (noise suppression).

**Network**
- Each device has its own identity, generated locally.
- Direct, encrypted connections (QUIC). When that isn't possible, traffic goes through a relay that only sees encrypted data.
- The group code is used to find who is online. There is no central list of groups.
- Messages are signed by their author.
- The group state is copied to every member, so the host can change without losing anything.

**What travels and how**

| What | How |
|---|---|
| Messages and reactions | To the whole group, signed |
| Voice | Directly between members |
| Screen and webcam | H.264 straight to viewers, with lost pieces resent and quality adapted to the network |
| Files and sounds | From the sender, verified by hash |
| Messages to offline friends | Encrypted, read when they open the app |

**Profile**
- Your profile stays on your device.
- To move it, the device already set up shows a temporary code; the other one enters it and receives the profile over a direct encrypted connection.

## Ideas and feedback

Ideas and suggestions are welcome: open an [issue](../../issues) or start a discussion.
