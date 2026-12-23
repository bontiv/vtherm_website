# Sonoff TRV-ZBT

## Device Information

The TRV-ZBT is the second generation (Gen2) of the Sonoff TRV. We recommand to use it with [Zigbee2MQTT](https://www.zigbee2mqtt.io/devices/TRV-ZBT.html). It behaves the same way with ZHA.

The TRV-ZBT only moves its valve when its internal thermostat changes state, so direct valve control needs the `sonoff_trv_zbt` quirk. The quirk is provided by the [vtherm_quirks](https://github.com/bontiv/vtherm_quirks) plugin, installed by the steps of the configuration guide below.

## Recommended TRV settings

- Disable [`smart_temperature_control`](https://www.zigbee2mqtt.io/devices/TRV-ZBT.html#smart-temperature-control-binary) (called "adaptive mode" in ZHA).
- Set [`temperature_accuracy`](https://www.zigbee2mqtt.io/devices/TRV-ZBT.html#temperature-accuracy-numeric) to -0.2°C, so the TRV follows the setpoint more closely.

## Temperature step

The TRV only accepts setpoints by steps of 0.5°C. That's why the configuration below sets a 0.5°C temperature step.

*Source: [Support for the new SONOFF TRV Gen2 discussion](https://github.com/jmcollin78/versatile_thermostat/discussions/2067).*
