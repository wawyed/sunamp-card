# Examples

Replace the entity ids with your own.

## Everything

![Shower](images/shower.png)

```yaml
type: custom:sunamp-card
percent: sensor.sunamp_charge_percent
energy: sensor.sunamp_energy
temperatures:
  - sensor.sunamp_temperature_top
  - sensor.sunamp_temperature_middle
  - sensor.sunamp_temperature_bottom
charging: binary_sensor.sunamp_charging
charge_power: sensor.sunamp_charge_power
flow_temp: sensor.heat_pump_flow_temperature
return_temp: sensor.heat_pump_return_temperature
flow_rate: sensor.heat_pump_flow_rate
time_left: sensor.sunamp_ready_in
time_left_label: shower ready in
draw_power: sensor.sunamp_draw_power
standby_power: sensor.sunamp_standby_loss
hot_temp: sensor.hot_water_outlet_temperature
cold_temp: sensor.cold_water_inlet_temperature
info:
  - entity: sensor.sunamp_hot_water_left
  - entity: sensor.sunamp_hot_water_minutes_left
    label: of shower
buttons:
  - name: Preheat
    icon: mdi:fire
    entity: input_boolean.sunamp_preheat
    active_name: Preheating…
    tap_action:
      action: perform-action
      perform_action: input_boolean.turn_on
      target: { entity_id: input_boolean.sunamp_preheat }
      confirmation: { text: 'Fill the Sunamp to full now?' }
    active_tap_action:
      action: perform-action
      perform_action: input_boolean.turn_off
      target: { entity_id: input_boolean.sunamp_preheat }
      confirmation: { text: 'Stop preheating?' }
```

## Running out

The outlet turns red when the water leaving the store drops below `low_temp`, once the card has seen the draw
for a minute (the pipe starts cool).

![Running out](images/running-out.png)

```yaml
type: custom:sunamp-card
percent: sensor.sunamp_charge_percent
temperatures:
  - sensor.sunamp_temperature_top
  - sensor.sunamp_temperature_bottom
draw_power: sensor.sunamp_draw_power
hot_temp: sensor.hot_water_outlet_temperature
cold_temp: sensor.cold_water_inlet_temperature
low_temp: 45
```

## Temperatures in °F

```yaml
type: custom:sunamp-card
temperatures:
  - sensor.sunamp_temperature_top
  - sensor.sunamp_temperature_bottom
melt_point: 136
low_temp: 113
```

## Charge only

```yaml
type: custom:sunamp-card
percent: sensor.sunamp_charge_percent
charging: binary_sensor.sunamp_charging
```
