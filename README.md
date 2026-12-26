# Bus Jaén

Web para consultar las líneas, las paradas y los próximos autobuses urbanos de Jaén. Está pensada para el móvil, se puede instalar y funciona sin conexión.

**No es oficial** ni tiene relación con la empresa del servicio. Los horarios son orientativos: salen de los PDF de [transporteurbanodejaen.es](https://www.transporteurbanodejaen.es/horarios) y de sus copias en [jaen24h.com](https://jaen24h.com/informacion/autobuses-urbanos-de-jaen/), y puede haber errores.

La posición de las paradas viene de OpenStreetMap: © [colaboradores de OpenStreetMap](https://www.openstreetmap.org/copyright), con licencia [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Solo están las 40 paradas identificadas con seguridad.

## Cómo actualizarla

Los horarios están en `fuente/bus-jaen.json` y los avisos y el contacto en `fuente/ajustes.json`. Tras cambiarlos:

```
python3 fuente/construir.py fuente/bus-jaen.json index.html --web
node fuente/prueba.js
```

`index.html` se genera: no lo edites a mano.
