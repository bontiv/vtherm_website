# Danfoss Ally

Der Danfoss Ally (Zigbee2MQTT) unterstützt die Selbstregulierung von _VTherm_ nur teilweise: Das Ventil öffnet oft nur zwischen 10 und 30 %, und die externe Temperatur muss mit 100 multipliziert gesendet werden. Der Quirk `danfoss_ally` behandelt diese Punkte.

Die Quirks werden vom Plugin [vtherm_quirks](https://github.com/bontiv/vtherm_quirks) bereitgestellt, das mit den Schritten der Konfigurationsanleitung unten installiert wird.
