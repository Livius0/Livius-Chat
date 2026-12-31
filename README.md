# Livius Chat

Chat, voice, streaming, a 3D town and games with your friends. For Windows, Linux, Android and the web.

No central server: devices connect directly to each other (peer-to-peer). No account, no subscription.

[![Watch the video](docs/poster.jpg)](https://livius0.github.io/Livius-Chat/)

*Video: [English](docs/demo.mp4) · [Italiano](docs/demo-it.mp4)*

*Versione italiana: [README.it.md](README.it.md)*

## Screenshots

![The plaza](docs/screens/plaza.jpg)

*The plaza, in the middle of the town*

| | |
|---|---|
| ![The town](docs/screens/town.jpg) | ![Driving](docs/screens/drive.jpg) |
| Livius Avenue, shops and traffic | Cars, vans, scooters and bikes |
| ![Gas station](docs/screens/gas.jpg) | ![Robbery](docs/screens/heist.jpg) |
| Fill up at the gas station | Robberies with your crew |
| ![Villa](docs/screens/villa.jpg) | ![Casino](docs/screens/casino.jpg) |
| Houses to buy and furnish | Casino, arcade and other games |
| ![Night](docs/screens/night.jpg) | ![Rain](docs/screens/rain.jpg) |
| Headlights on, at night | Puddles that mirror the city |

## Features

**Groups and chat**
- Groups with text and voice channels
- Join with a code or an invite file
- Replies, @mentions, reactions, emoji, pinned messages, search
- File sharing
- Status with a custom message, notifications and unread badges
- The group owner sets its name and picture

**Voice and video**
- Voice chat with noise suppression and echo cancellation
- Push-to-talk, per-user volume, ping of every member
- Screen or window sharing up to 1080p at 60 fps, with the audio of a single app
- Webcam with blurred or custom background, shown in tiles like a video call
- The person streaming doesn't have to send the video to everyone: viewers pass it on to each other at the same quality
- Quality adapts to your connection, so streams stay smooth even on a slow upload
- Shared soundboard, managed by the owner and the moderators

**The town**
- A 3D town shared by the whole group: a plaza in the middle, avenues, a ring road, a park with a lake, a stadium and a neighbourhood with houses
- In the plaza: a carousel, a fountain, a café and a street market. Around it: a playground, a rose garden, a sports court and chess tables. Sit on the benches and at the tables, and have a go on the swings, the slide and the carousel
- Public plaza: the town with other people, up to 20 per plaza. You talk to whoever is nearby; you can mute, block or report anyone
- Two bus lines: the ring line, which also serves the houses street, and the central one. A ticket costs 1 LP, and now and then the inspector gets on
- Shadows that follow people, cars, trees and buildings, on PCs with a graphics card
- Day, sunset and night, with street lamps and headlights that light up the road; sun, clouds and rain with thunder. A day lasts 48 minutes and is the same for everyone, or pick the time and weather yourself in the settings
- Rain leaves puddles that mirror the city and then dry up; car paint and windows reflect what is around them
- You open the door to get in and out of vehicles
- Walk, run and jump; your avatar moves its mouth while you talk in voice
- Passers-by to talk to, traffic, traffic lights, a minimap and a town guide
- Shops you walk into: bar, pharmacy, post office, minimarket, bank, jeweller, pizzeria, cinema, hotel, casino, arcade and the Livius Shop, each with its own music. What you buy is handed to you over the counter and stays in your hand: a sandwich, a pizza, an ice cream, a coffee
- Vehicles from the dealership: scooter, bike, moped, car, van and sports car. Lock them, take friends along, repair them at the garage, fill up at the gas station. Cars lean into corners and dip when braking; bikes and mopeds lean with the rider
- Houses: apartments with a balcony, small villas and villas with a pool and a terrace. Furnish them, invite friends, play your PC's music on the jukebox
- Jobs: street cleaner, shop assistant, postman, mechanic, bus driver and police officer
- Robberies with your crew: put on the balaclava, stay at the till, then get away from the police. With your van you can load the goods and sell them on foot to the fence, once the police are off your tail. The highway patrol sports car is faster than yours and can ram you
- Street races on the ring road
- Get caught and you spend 5 minutes in a cell at the police station, or pay bail to get out: 200 LP the first time, doubling each time you're arrested, up to 10,000

**Games**
- Livius City: a board game for the whole group
- Arcade: shooting gallery, zombies, bombs and a drawing game
- Casino: roulette, slots, blackjack and the wheel, played only with LiviusPoints
- Livius Monster, Livius Hide and other group games

**LiviusPoints and cosmetics**
- Points every day, from jobs and by playing
- Spend them on houses, furniture, vehicles and in the Livius Shop: profile frames, banners, hats, jackets and moves
- They can't be bought and have no cash value

**Friends**
- Personal friend code
- Private chats and calls that ring like a phone call
- Messages are delivered even if your friend is offline
- Block anyone you like: no requests, messages or calls, and in groups you share you won't see them write or hear them. They aren't told, and it applies on all your devices

**Groups and devices**
- Automatic host: if the host leaves, someone else takes over
- Roles: owner, moderators, members
- PC and phone on the same account, kept in sync: profile, house, vehicles

**Languages**: English, Italian and Spanish.

## Why Livius Chat

| | Many chat apps | Livius Chat |
|---|---|---|
| Servers | Central | None, peer-to-peer |
| Account | Email and password | Just a name |
| Messages | On the company's servers | On the members' devices |
| Screen sharing (free) | Often 720p · 30 fps | 1080p · 60 fps |
| Games | External | Built in |

Independent project. Original graphics, music and sounds; the few downloaded sounds are CC0.

## Install

- **Windows**: `livius-chat.exe`
- **Linux**: `livius-chat-linux` (make it executable with `chmod +x`)
- **Android**: `livius-chat.apk` (Android 9+, 64-bit)
- **Web**: [livius0.github.io/livius-web](https://livius0.github.io/livius-web/), nothing to install

Downloads are in [Releases](../../releases/latest).

The web version works best in **Chrome** or **Edge**, webcam and screen sharing included. In Firefox you can chat, talk and watch the others, but not send your webcam or screen. On phone browsers screen sharing isn't available: use the Android app.

## Technical

**Language**: Rust.
**Main libraries**: egui/eframe (UI), wgpu (3D), iroh and iroh-gossip (networking), Opus (voice), H.264 (video), RNNoise (noise suppression).

**Network**
- Each device has its own identity, generated locally.
- Direct, encrypted connections (QUIC). When that isn't possible, traffic goes through a relay that only sees encrypted data.
- The group code is used to find who is online. There is no central list of groups.
- Messages are signed by their author.
- The group state is copied to every member, so the host can change without losing anything.
- A phone in the background slows down its updates to save battery.

**What travels and how**

| What | How |
|---|---|
| Messages and reactions | To the whole group, signed |
| Voice | Directly between members |
| Screen and webcam | H.264 to viewers, directly or through another viewer, with lost pieces resent and quality adapted to the network |
| Files and sounds | From the sender, verified by hash |
| Messages to offline friends | Encrypted, read when they open the app |

**Profile**
- Your profile stays on your device.
- To move it, the device already set up shows a temporary code; the other one enters it and receives the profile over a direct encrypted connection.

## Support

Livius Chat is free and will stay free. If you like it, you can [make a donation with PayPal](https://www.paypal.com/donate/?hosted_button_id=LKC7ZEBZGVZBA). Donations don't give LiviusPoints or any advantage in the game.

## License

From 0.3.2 the [Livius Chat license](LICENSE) applies: free to use and to copy unmodified, but not to sell. Earlier versions stay under the GPL-3.0.

## Ideas and feedback

Ideas and suggestions are welcome: open an [issue](../../issues) or start a discussion.
