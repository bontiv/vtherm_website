# Sonoff TRV-ZBT

## Informations sur l'appareil

Le TRV-ZBT est la deuxième génération (Gen2) de la vanne Sonoff TRV. Nous recommandons de l'utiliser avec [Zigbee2MQTT](https://www.zigbee2mqtt.io/devices/TRV-ZBT.html). Le comportement est le même avec ZHA.

Le TRV-ZBT ne bouge sa vanne que lorsque son thermostat interne change d'état : le contrôle direct de la vanne nécessite donc le quirk `sonoff_trv_zbt`. Ce quirk est fourni par le plugin [vtherm_quirks](https://github.com/bontiv/vtherm_quirks), installé par les étapes du guide de configuration ci-dessous.

## Réglages recommandés de la vanne

- Désactivez [`smart_temperature_control`](https://www.zigbee2mqtt.io/devices/TRV-ZBT.html#smart-temperature-control-binary) (appelé « adaptive mode » dans ZHA).
- Réglez [`temperature_accuracy`](https://www.zigbee2mqtt.io/devices/TRV-ZBT.html#temperature-accuracy-numeric) à -0,2 °C, pour que la vanne suive la consigne au plus près.

## Pas de température

La vanne n'accepte que des consignes par pas de 0,5 °C. C'est pourquoi la configuration ci-dessous utilise un pas de température de 0,5 °C.

*Source : [discussion « Support for the new SONOFF TRV Gen2 »](https://github.com/jmcollin78/versatile_thermostat/discussions/2067).*
