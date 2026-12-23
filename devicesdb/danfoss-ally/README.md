# Danfoss Ally

The Danfoss Ally (Zigbee2MQTT) only partially supports self-regulation by _VTherm_: the valve often opens only between 10 and 30 %, and the external temperature must be sent multiplied by 100. The `danfoss_ally` quirk handles these points.

The quirks are provided by the [vtherm_quirks](https://github.com/bontiv/vtherm_quirks) plugin, installed by the steps of the configuration guide below.
