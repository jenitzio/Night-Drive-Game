# Night Drive — Port Meridian

**Night Drive** is a browser-based, 3D arcade driving game set in the fictional coastal city of **Port Meridian**. The player chooses a vehicle, enters the city after dark, and tries to stay on the road for as long as possible while an increasingly coordinated police pursuit closes in.

It is a self-contained front-end game: the renderer, simulation, UI, audio handling and GLB model loader are written in native JavaScript. It uses **WebGL 2** and does not need a framework, bundler, database, API key, or `npm install` step. Python's built-in HTTP server is used to serve the files because browsers do not reliably load ES modules and local 3D/audio assets from `file://` URLs.

## Gameplay

- **Choose a car:** seven selectable vehicles, from a nimble sports coupe and supercar to a sedan, SUV, hatchback and utility truck.
- **Survive the pursuit:** police response escalates through five heat levels. Road units pursue and search for the player; motorcycle units, helicopter support and marine patrols join at higher levels.
- **Use the harbour:** drive onto the ferry when it is docked, stay aboard during the crossing, or stop at a marina and use the interaction control to board a powerboat. The water can provide a route away from road units, but it is not a guaranteed escape.
- **Navigate a living city:** traffic, pedestrians, traffic lights, bridges, a harbour, industrial and commercial areas, and six named districts populate the city.
- **Manage the drive:** vehicle condition, speed, elapsed time, distance, pursuit heat, capture progress and score are shown in the HUD. Collisions damage the vehicle; civilian incidents reduce the score and increase dispatch pressure.
- **Play your way:** keyboard and gamepad controls, a remappable keyboard layout, camera options, audio/graphics settings, and locally saved vehicle selection and personal bests.

A run ends when the player is caught or the chosen vehicle is disabled. The aim is to beat your best survival time and score.

## Requirements

- A modern desktop browser with **WebGL 2** enabled.
- Python 3 only for the optional local server.
- Optional: Node.js and PM2 only if you want the local server managed as a background process.
- **GitHub Pages needs no runtime, build tool, package install, or server process.**

No third-party JavaScript packages are required. The 3D models, fonts and audio are served from this repository's `assets/` directory.

## Restore the binary game assets

The source code requires the files in the `assets/` directory too. The GLB models, OGG audio, TTF fonts and PNG textures are distributed in a separate `Night-Drive-Game-assets-only.zip` archive. Without these files, the browser returns 404 errors for model and audio requests.

1. Download the asset archive.
2. From a local clone of this repository, run:

   ```bash
   bash scripts/import-assets.sh ~/Downloads/Night-Drive-Game-assets-only.zip
   git add assets/
   git status --short
   git commit -m "Add complete game assets"
   git push origin main
   ```

The import script verifies every asset against the archive's SHA-256 manifest before copying. Once the asset files are pushed, GitHub Pages republishes the site. The game expects files such as `assets/city/building-type-g.glb` and the other matching files beneath `assets/`.

## Deploy on GitHub Pages

This is a static website and requires no build command. In the repository, open **Settings → Pages**, select **Deploy from a branch**, choose branch **`main`** and folder **`/(root)`**, then save. After the deployment completes, visit [https://jenitzio.github.io/Night-Drive-Game/](https://jenitzio.github.io/Night-Drive-Game/).

GitHub Pages does not run PM2 and does not use port 1234; those instructions below are for self-hosting.

## Run locally on port 1234

From the repository root:

```bash
python3 -m http.server 1234 --bind 127.0.0.1
```

Open **http://127.0.0.1:1234** in your browser. Keep the terminal open while playing; press `Ctrl+C` to stop the server.

> Do not open `index.html` directly as a `file://` URL. The game loads JavaScript modules and assets over HTTP.

## Run with PM2 on port 1234

On Ubuntu or Debian:

```bash
sudo apt update
sudo apt install -y git python3
sudo npm install --global pm2
```

Clone the repository and start its ecosystem configuration:

```bash
git clone https://github.com/jenitzio/Night-Drive-Game.git
cd Night-Drive-Game
pm2 start ecosystem.config.cjs
pm2 status
```

The PM2 configuration uses the repository directory as its working directory and serves the game on `127.0.0.1:1234`. It does not contain machine-specific paths. View logs or stop the process with:

```bash
pm2 logs night-drive-game
pm2 stop night-drive-game
```

To restore the process list after a reboot, run `pm2 save`, then run `pm2 startup` and follow the command PM2 prints for your account. Run `pm2 save` again after changing the process configuration.

### Changing the bind address

The default bind address is `127.0.0.1`, which keeps the static server accessible only from the same machine. This is suitable when a reverse proxy on that machine forwards requests to port 1234. To expose the server on your local network, set `BIND_ADDRESS=0.0.0.0` when starting PM2 and configure your firewall deliberately:

```bash
BIND_ADDRESS=0.0.0.0 pm2 start ecosystem.config.cjs
```

Do not expose the Python development server directly to the public internet. Use a properly configured production web server or reverse proxy for public hosting.

## Controls

Default keyboard controls:

| Action | Key |
| --- | --- |
| Accelerate | `W` or `↑` |
| Brake / reverse | `S` or `↓` |
| Steer left | `A` or `←` |
| Steer right | `D` or `→` |
| Handbrake | `Space` |
| Marina interaction | `E` |
| Camera mode | `C` |
| Change chase-camera distance | `V` |
| Pause / resume | `Escape` |

The controls screen in the game lets you remap keys. Right-drag on the game view to look around. In the garage, drag to rotate the vehicle preview.

Gamepad support is also included: left stick to steer, RT to accelerate, LT to brake, A for handbrake, X for marina interaction, Y for camera mode, and Start to pause.

## Project layout

```text
.
├── assets/                 # GLB models, textures, fonts and OGG audio
├── game/                   # Simulation, rendering, input, UI and audio modules
├── static/                 # Stylesheet and SVG mark
├── ecosystem.config.cjs    # PM2 static-server configuration (port 1234)
├── index.html              # Game entry point
└── README.md
```

The game stores personal settings, selected vehicle and best-run records in the browser's `localStorage`; no player account or server-side database is used.

## Credits and licensing

See [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) for asset/font attribution and licence notes. The repository's root `LICENSE` applies to the project code only to the extent that the code is owned by the project licensor; third-party assets remain under their respective licences.

## Troubleshooting

- **WebGL 2 unavailable:** enable browser hardware acceleration and update your graphics drivers. The game requires a WebGL 2 context.
- **A blank or incomplete scene:** make sure the complete `assets/`, `game/` and `static/` folders were uploaded and that you are serving the repository root.
- **Port 1234 is already in use:** stop the other service or choose another port in `ecosystem.config.cjs` (and use the same port in the direct Python command).
- **No audio at first:** browsers generally require a user interaction before audio playback can start. Press a game button or unmute after the page loads.
