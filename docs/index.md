# Sunamp Card

A Home Assistant dashboard card that draws a Sunamp heat battery as a live picture: the store's temperature
layers as the cells of a battery, the charge circuit from the heat pump on the left, the hot water side on the
right, and the numbers placed on the drawing.

![Charging from the heat pump](images/charging.png)

The card is display only. It shows the sensors you give it and works out nothing itself: model the charge,
energy and time left in Home Assistant and pass those sensors in. Anything you don't configure is not drawn.

Tested with a Thermino 210 xPlus. Not made or endorsed by Sunamp. To get readings from a Sunamp into Home
Assistant, see [ESPHome Sunamp reader](https://github.com/wawyed/esphome-sunamp).

```{toctree}
:maxdepth: 2

installation
configuration
examples
contributing
```
