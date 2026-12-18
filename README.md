# Sunamp Card

A Home Assistant dashboard card that draws a Sunamp heat battery as a live picture, with the numbers placed on
the drawing: the store's layers, the charge, the heat going in from the heat pump and the hot water going out.

![Charging from the heat pump](https://raw.githubusercontent.com/wawyed/sunamp-card/main/docs/images/charging.png)

## Features

- **The battery's cells are the store's temperature sensors**, top to bottom, each coloured by its temperature:
  blues = solid, ambers = mixed, oranges to red = molten. While a tap runs, and for a while after, the cells say
  "drawing" / "settling", because the sensors then read the cooled water, not the material.
- **A charge bar** on the battery's right edge, with stripes moving up while charging and down while a tap runs.
- **The charge circuit** on the left (flow in, return out) and **the hot water side** on the right (hot out,
  cold in), animated while in use, with their temperatures. The outlet turns red, "running out", when it drops
  below a temperature you choose.
- **A status line** (`⚡ 4.8 kW in · ready in ~10 min`, `🚿 9.1 kW out`, `idle · losing 40 W`), a footer with
  energy stored and any values you add, and optional buttons (for example a preheat switch).
- Units follow your sensors: °C or °F, W or kW, Wh or kWh.
- Tap a value for its details. Visual editor.
- Display only: the card works out nothing itself and changes nothing unless you configure a button or action
  and tap it.

Tested with a Thermino 210 xPlus. Not made or endorsed by Sunamp. No readings from your Sunamp yet? See
[ESPHome Sunamp reader](https://github.com/wawyed/esphome-sunamp).

| Shower                                                                                      | Running out                                                                                           | Standing full                                                                                             |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| ![Shower](https://raw.githubusercontent.com/wawyed/sunamp-card/main/docs/images/shower.png) | ![Running out](https://raw.githubusercontent.com/wawyed/sunamp-card/main/docs/images/running-out.png) | ![Standing full](https://raw.githubusercontent.com/wawyed/sunamp-card/main/docs/images/standing-full.png) |

<!-- ha-marketplace:exclude-start -->

## Install

### Marketplace

The card is not in the Marketplace's list yet, so add it as a custom repository:

1. Go to **Settings**, **Marketplace** (administrators only).
2. Open the three-dot menu, **Custom repositories**, add `https://github.com/wawyed/sunamp-card` with type
   **Dashboard**.
3. Open **Sunamp Card**, select **Install**, then **Install** again.
4. Reload your browser.

This button does steps 1 to 3 for you:

[![Open your Home Assistant instance and open this repository in the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=wawyed&repository=sunamp-card&category=plugin)

### Manual

1. Download `sunamp-card.js` from the latest release into `config/www/`.
2. Add a dashboard resource: URL `/local/sunamp-card.js`, type **JavaScript module**.

<!-- ha-marketplace:exclude-end -->

## Minimum config

You need either a charge % or at least one temperature:

```yaml
type: custom:sunamp-card
percent: sensor.sunamp_charge_percent
```

```yaml
type: custom:sunamp-card
temperatures:
  - sensor.sunamp_temperature_top
  - sensor.sunamp_temperature_middle
  - sensor.sunamp_temperature_bottom
```

## Documentation

All options and examples: <https://wawyed.github.io/sunamp-card/>

## Development

`npm ci`, then `npm test`, `npm run lint`, `npm run typecheck` and `npm run build`. The build writes
`dist/sunamp-card.js`. To see the card with invented data, serve the repository (for example
`python -m http.server`) and open `/preview/`.

## Licence

MIT
