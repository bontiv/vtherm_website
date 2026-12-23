# Tuya TV02-Zigbee / Moes TV01-ZB

Der Tuya TV02-Zigbee und der Moes TV01-ZB (Zigbee2MQTT oder ZHA) melden kein `hvac_action`, daher ist der von _VTherm_ angezeigte Heizzustand ungenau. Der Quirk `tuya_tv02` behandelt dies.

Die Quirks werden vom Plugin [vtherm_quirks](https://github.com/bontiv/vtherm_quirks) bereitgestellt, das mit den Schritten der Konfigurationsanleitung unten installiert wird.
