# Forex Sessions

See which forex sessions are open (Asia, London and New York) on a globe and a 24-hour timeline.

Opening and closing times are shown in your computer's timezone, and daylight saving time is handled for you. The extension works offline.

## Install

The extension is not in the Raycast Store. To install it from source, you need [Node.js](https://nodejs.org) and Raycast.

1. Clone the repository and build the extension:

	```sh
	git clone https://github.com/ariefrahmansyah/raycast-extensions.git
	cd raycast-extensions/forex-sessions
	npm install
	npm run build
	```

2. In Raycast, run **Import Extension** and select the `forex-sessions` folder.

## Use the command

Open Raycast and run **Show Forex Sessions**. The view updates every minute while it is open.

On weekends, the timeline shows the first 24 hours of the next trading week.

## Session hours

| Session  | Hours, Monday to Friday | Timezone           |
| -------- | ----------------------- | ------------------ |
| Asia     | 09:00–18:00             | `Asia/Tokyo`       |
| London   | 08:00–17:00             | `Europe/London`    |
| New York | 08:00–17:00             | `America/New_York` |

Forex has no official session hours. These are common conventions, and other sources may differ by an hour or so. Public holidays are not taken into account. To change the hours, edit `src/sessions.ts`.

## Development

```sh
npm install
npm run dev
```

`npm run dev` loads the extension into Raycast and reloads it when you save a file.

## Credits

Coastlines come from [Natural Earth](https://www.naturalearthdata.com) through [world-atlas](https://github.com/topojson/world-atlas).

## Disclaimer

The extension provides this information "as is", without warranty of any kind. Nothing in it is investment advice.
