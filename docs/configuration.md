# Configuration

You need either `percent` or at least one sensor in `temperatures`. Everything else is optional, and a value is
drawn only when its sensor is configured. Sensors that are `unavailable` or `unknown` show `–` (a grey cell for
temperatures); they are never treated as 0.

The visual editor covers everything except `info`, `buttons`, `tap_action`, `hold_action` and `entity`, which are
set in YAML. The editor keeps them as they are.

## Options

| Key                         | What it is                                                                                                                                                                                                    | Shown when                                                                      |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `title`                     | Text above the drawing                                                                                                                                                                                        | set                                                                             |
| `percent`                   | Charge %                                                                                                                                                                                                      | on the battery cap and as the charge bar; with no temperatures, as a plain fill |
| `energy`                    | Energy stored (kWh; Wh and MWh are converted)                                                                                                                                                                 | first item of the footer                                                        |
| `temperatures`              | List of temperature sensors, **top to bottom**, one cell each                                                                                                                                                 | always (the words are dropped above 6 cells)                                    |
| `melt_point`                | Melt point of the phase-change material, in your sensors' unit. Default `58` (Sunamp P58). °F: `136`                                                                                                          | colours: solid below melt − 4, mixed up to melt + 2, molten above               |
| `settle_minutes`            | Minutes after a draw during which cells say "settling". Default `20`, `0` = off. Counted from when `draw_power` last changed, so it needs a `draw_power` that drops to a steady value (0) when the tap closes | cells                                                                           |
| `charging`                  | On/off sensor: on = charging. If set, it decides (unavailable = not charging)                                                                                                                                 |                                                                                 |
| `charge_power`              | Heat going into the store (W or kW). Without `charging`, above `active_threshold` = charging                                                                                                                  | status line while charging                                                      |
| `flow_temp`, `return_temp`  | Charge circuit in and out temperatures                                                                                                                                                                        | on the left pipes while charging; their difference in the footer                |
| `flow_rate`                 | Charge circuit flow rate                                                                                                                                                                                      | footer while charging                                                           |
| `time_left`                 | When it will be ready: a duration sensor (s, min, h, d) or a timestamp                                                                                                                                        | status line while charging, if more than 0                                      |
| `time_left_label`           | Words before the time. Default `ready in`                                                                                                                                                                     |                                                                                 |
| `draw_power`                | Heat leaving for the taps (W or kW). Above `active_threshold` = drawing                                                                                                                                       | status line while drawing                                                       |
| `standby_power`             | Standby heat loss (W or kW)                                                                                                                                                                                   | status line while idle                                                          |
| `hot_temp`                  | Temperature of the hot water leaving the store (a pipe sensor)                                                                                                                                                | on the top right pipe while drawing                                             |
| `cold_temp`                 | Temperature of the cold water coming in                                                                                                                                                                       | on the bottom right pipe while drawing                                          |
| `low_temp`                  | `hot_temp` below this reads "running out", in red, once the card has seen the draw for 60 s. Default `45`, in the sensor's unit (about `113` for °F)                                                          | while drawing                                                                   |
| `active_threshold`          | Charging and drawing threshold in W. Default `50`                                                                                                                                                             |                                                                                 |
| `info`                      | List of `{ entity, label }` shown in the footer as value, unit, label                                                                                                                                         | always                                                                          |
| `buttons`                   | List of buttons (below)                                                                                                                                                                                       | always                                                                          |
| `tap_action`, `hold_action` | Standard Home Assistant actions for the card's background. Default tap: more-info of `entity`                                                                                                                 |                                                                                 |
| `entity`                    | The sensor the default tap opens. Default: `percent`, else the first temperature                                                                                                                              |                                                                                 |

Tapping any value (a cell, a pipe temperature, a footer item, the status line) opens that sensor's details. Only
the background can be long-pressed, and only when `hold_action` is set.

## Buttons

Each button runs the standard Home Assistant action you give it. The card knows nothing about what it does.

| Key                 |                                                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------------------------- |
| `name`, `icon`      | Text and `mdi:` icon                                                                                          |
| `entity`            | Optional. The button is lit while this entity is in any state but `off`, and disabled while it is unavailable |
| `active_name`       | Text while lit                                                                                                |
| `tap_action`        | Action while not lit (supports `confirmation`). Required                                                      |
| `active_tap_action` | Action while lit. If omitted, `tap_action` is used in both states                                             |
