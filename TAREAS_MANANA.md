# Tareas para continuar manana

## Pendientes principales

- [ ] Implementar lector GM66 activo en `Medicamentos` (captura por teclado tipo pistola).
- [ ] Al escanear codigo nuevo: abrir modal de crear medicamento con codigo prellenado.
- [ ] Al escanear codigo existente: abrir modal de accion rapida con opciones `Refill` o `Salida`.
- [ ] Crear hook reutilizable para escaneo (`useBarcodeScanner`) con buffer + Enter.
- [ ] Anadir opcion "silenciar 5 min" para alertas criticas.
- [ ] Agregar repeticion de beep mientras exista alerta `high` no confirmada.
- [ ] Revisar y unificar textos finales en espanol (microcopy completo).
- [ ] Ejecutar pruebas manuales de cierre:
  - [ ] login
  - [ ] crear medicamento
  - [ ] entrada/salida
  - [ ] descarte vencidos
  - [ ] alertas en tiempo real globales
- [ ] Preparar checklist de cierre `v1.0.0` (funcional, visual y tecnico).

## Completadas

- [x] Confirmaciones visuales para acciones criticas.
- [x] Dashboard mejorado con mejor layout y nuevos graficos.
- [x] Iconos en menu y acciones clave.
- [x] Alertas globales en tiempo real (toast/banner/contador).
- [x] Alertas de stock bajo (<5).
- [x] Alertas de proximidad de vencimiento (<=7 dias).
- [x] Verificacion periodica global de alertas de vencimiento/stock (cada 60s en backend).
