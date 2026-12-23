# Danfoss Ally

Le Danfoss Ally (Zigbee2MQTT) n'est que partiellement compatible avec l'auto-régulation de _VTherm_ : la vanne n'ouvre souvent qu'entre 10 et 30 %, et la température externe doit être envoyée multipliée par 100. Le quirk `danfoss_ally` prend en charge ces points.

Les quirks sont fournis par le plugin [vtherm_quirks](https://github.com/bontiv/vtherm_quirks), installé par les étapes du guide de configuration ci-dessous.
