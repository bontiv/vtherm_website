# Tuya TV02-Zigbee / Moes TV01-ZB

Le Tuya TV02-Zigbee et le Moes TV01-ZB (Zigbee2MQTT ou ZHA) ne remontent pas `hvac_action` : l'état de chauffe affiché par _VTherm_ est donc inexact. Le quirk `tuya_tv02` prend ce point en charge.

Les quirks sont fournis par le plugin [vtherm_quirks](https://github.com/bontiv/vtherm_quirks), installé par les étapes du guide de configuration ci-dessous.
