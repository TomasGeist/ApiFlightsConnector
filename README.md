# API Flights Connector

Proyecto chico de practica hecho con NestJS para simular un conector de vuelos de estilo traveltech.

La idea es consultar varios proveedores con formatos distintos, adaptar sus respuestas y devolver una lista unificada de vuelos desde una misma API.

## Objetivo del proyecto

Este proyecto busca practicar conceptos basicos pero importantes para una API backend:

- Modularizar una aplicacion con NestJS.
- Separar controller, service y providers.
- Usar adapters para normalizar datos externos.
- Simular integracion con distintos proveedores de vuelos.
- Devolver una respuesta comun aunque cada proveedor tenga una estructura diferente.

No es una API productiva ni consume proveedores reales de vuelos. Es una prueba tecnica personal para entender como podria organizarse un conector inicial dentro de una solucion traveltech.

## Stack

- Node.js
- NestJS
- TypeScript
- Axios
- Swagger

## Funcionamiento general

La API expone un endpoint principal:

```http
GET /flights
```

Recibe origen, destino y opcionalmente fecha:

```http
GET /flights?origin=EZE&destination=MAD
```

El flujo interno es:

1. `FlightsController` recibe la consulta HTTP.
2. `FlightsService` ejecuta la busqueda en todos los proveedores registrados.
3. Cada provider adapta su propio mock de datos al formato comun `FlightNormalized`.
4. El servicio combina los resultados revisa si el resultado ya fue cacheado en los ultimos 5s (solo para este proyecto) y devuelve una unica lista.


## Modulo de vuelos

El modulo `FlightsModule` agrupa la logica relacionada con busquedas de vuelos.

Registra:

- `FlightsController`: entrada HTTP.
- `FlightsService`: orquesta la consulta a proveedores.
- `ProviderA`, `ProviderB`, `ProviderC`: adaptadores de proveedores.
- `AirlinesService`: servicio auxiliar para resolver codigos de aerolineas.
- `DateNormalizedService`: servicio auxiliar para resolver los formatos de fecha y hora.

Tambien registra el token `FLIGHT_PROVIDERS`, que permite inyectar todos los providers como una lista:

```ts
@Inject('FLIGHT_PROVIDERS') private providers: FlightProvider[]
```

Esto permite que `FlightsService` no dependa directamente de una clase concreta de proveedor, sino de una interfaz comun.

## Providers y normalizacion

Cada proveedor mock tiene una estructura diferente.

Por ejemplo:

- `GlobalTrax` usa `flight_details`, `route`, `departure`.
- `Oceanic` usa `from`, `to`, `departure_time`, `airline_code`.
- `SkyHigh` usa `id`, `origin`, `destination`, `dep`.

Los adapters convierten esas estructuras al DTO comun:

```ts
export interface FlightNormalized {
  code: string;
  origin: string;
  destination: string;
  date: string;
  hour: string;
  airline: string;
  price: number;
}
```

Ejemplo de respuesta:

```json
[
  {
    "code": "GT-001",
    "origin": "EZE",
    "destination": "MAD",
    "date": "2026-07-01",
    "hour": "10:00:00",
    "airline": "Lufthansa",
    "price": 240
  }
]
```

## Servicio de aerolineas

`AirlinesService` carga una lista externa de aerolineas desde un JSON publico y arma un mapa en memoria para resolver codigos como `LA`.

En este proyecto se usa especialmente en `ProviderB`, porque el mock de Oceanic guarda la aerolinea como codigo y no como nombre.

Si no encuentra el codigo, devuelve:

```txt
Unknown Airline
```

## Como correr el proyecto

docker compose up --build

- localhost:3000/docs
- localhost:3000/flights


## Endpoints

### Buscar vuelos

```http
GET /flights?origin=EZE&destination=MAD
```

Query params:

| Parametro | Requerido | Descripcion |
| --- | --- | --- |
| `origin` | Si | Codigo IATA de origen. Ejemplo: `EZE` |
| `destination` | Si | Codigo IATA de destino. Ejemplo: `MAD` |
| `date` | No | Fecha de salida. En los mocks se trabaja con fechas ISO. |



