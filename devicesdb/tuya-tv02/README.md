# Tuya TV02-Zigbee / Moes TV01-ZB

The Tuya TV02-Zigbee and the Moes TV01-ZB (Zigbee2MQTT or ZHA) do not report `hvac_action`, so the heating state shown by _VTherm_ is inaccurate. The `tuya_tv02` quirk handles this.

The quirks are provided by the [vtherm_quirks](https://github.com/bontiv/vtherm_quirks) plugin, installed by the steps of the configuration guide below.
