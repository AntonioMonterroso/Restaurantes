export const DOLORES = [
  ['3–5 %', 'Lo que le queda al dueño', 'De cada Q 100 que entran, la utilidad típica es de Q 3 a Q 5. Cualquier fuga se nota.', 'NRA y Toast'],
  ['≈ 4 %', 'Robo hormiga', 'Cortesías que nadie autorizó, anulaciones después de cobrar y efectivo que no cuadra.', 'Estimación de la industria'],
  ['5–15 %', 'De lo comprado, a la basura', 'Lo que se vence, se quema o regresa del plato. Casi nunca se anota.', 'Winnow'],
  ['+12 %', 'El pollo sube y el precio no', 'La inflación se come el margen plato por plato sin que nadie lo vea.', 'Gremial de Restaurantes, 2026'],
  ['≈ 30 %', 'Comisión de las apps', 'Por cada pedido de delivery, casi un tercio se queda en la app.', 'Francorp en Prensa Libre'],
  ['62 %', 'De las quejas: órdenes equivocadas', 'La comanda en papel se pierde, se lee mal o llega tarde.', 'Toast'],
];

export const PAQUETES = [
  ['candado', 'Antifraude y caja', 'Nadie anula ni regala sin dejar huella.', ['Anular o regalar solo con PIN de gerente y motivo', 'Bitácora con hora, persona y quién autorizó', 'Radar: quién anula más que el equipo, y si fue después de cobrar', 'Cuadre de caja a ciegas por turno', 'Resumen de la noche en su WhatsApp'], 'Robo interno ≈ 4 % de las ventas (estimación de la industria).'],
  ['documento', 'Impuestos al día', 'Lo que su contador necesita, sin pedirlo.', ['Semáforo del tope de pequeño contribuyente', 'IVA de ventas estimado y retención de tarjetas', 'Ventas por día, forma de pago y canal, listas para el contador', 'Planilla con IGSS y propinas por puntos', 'Todo cobro queda registrado, aunque no haya internet'], 'Diseñado por una firma de contadores guatemaltecos.'],
  ['grafica', 'Ganancia por plato', 'Sepa cuánto le deja cada plato, hoy.', ['Cada compra actualiza el costo de las recetas', '«El pollo subió 12 %: cobre la tostada a Q 11.00»', 'Ingeniería de menú: qué subir, empujar o quitar', 'Debería haber vs. hay, en quetzales', 'Compra sugerida con quincena, feriados y la Quema del diablo'], 'Medir la merma la reduce cerca de la mitad (Leanpath).'],
  ['enviar', 'Vender sin apps', 'Que el cliente le pida a usted, no a la app.', ['Enlace propio de pedidos para WhatsApp y redes', 'Domicilio con su repartidor y control del efectivo', 'Margen real por canal de venta', 'Lealtad con el teléfono, sin descargar nada', 'Encuesta al salir: la queja llega al gerente en minutos', 'Reservas con anticipo'], 'Con anticipo, las reservas que no llegan bajan de 2.5 % a 0.8 % (Resos).'],
  ['chef', 'Cocina sin errores', 'Lo que se pide es lo que sale.', ['Pantalla por estación con semáforo de tiempo', 'Alergias en banda roja en la comanda', 'Receta con cantidades y foto del emplatado', 'Aviso de mesa olvidada', 'Tiempos que marcha el mesero (entrada, fuerte, postre)', 'Agotados que desaparecen solos del QR'], '62 % de las quejas son por órdenes equivocadas (Toast).'],
  ['personas', 'Equipo y rotación', 'Alguien nuevo aprende en días.', ['Modo práctica que no cuenta en ventas', 'Prueba de la carta: precios y alérgenos', 'Listas de apertura, higiene y cierre con foto', 'Temperaturas con alerta', 'Propina repartida por puntos, con recibo', 'Costo del equipo con IGSS, en % de ventas'], 'La rotación del personal por hora supera 100 % al año (Fountain).'],
  ['chispa', 'Pregúntele al restaurante', 'Pregunte como le preguntaría a su contador.', ['«¿Cuánto vendí en tostadas este mes?»', '«¿Quién anuló más esta semana?»', '«¿Qué tengo que comprar?»', 'Responde con sus datos y una gráfica'], 'En español de aquí, con sus propios números.'],
  ['luz', 'Sin luz ni internet', 'El corte no le para la venta.', ['Cada aparato guarda todo y sigue', 'Servidor del local: caja, cocina y meseros conectados sin internet', 'UPS para módem, servidor e impresora', 'Cobros guardados en el local, suben solos al volver'], 'En junio de 2024, las lluvias dejaron sin luz a más de 163 mil usuarios (La Hora).'],
];

export const COMPARAR = [
  ['Caja, mesas y pantalla de cocina', 'si', 'si'],
  ['Pago desde la mesa, dividido por platillo', 'aveces', 'si'],
  ['Semáforo de pequeño contribuyente', 'no', 'si'],
  ['Anular o regalar solo con PIN y motivo', 'aveces', 'si'],
  ['Radar antifraude por persona', 'no', 'si'],
  ['Cuadre de caja a ciegas', 'no', 'si'],
  ['Costo por plato que se actualiza solo', 'no', 'si'],
  ['Ingeniería de menú', 'no', 'si'],
  ['Compra sugerida con fechas de Guatemala', 'no', 'si'],
  ['Sigue vendiendo sin internet', 'aveces', 'si'],
  ['Kit sin luz con servidor en el local', 'no', 'si'],
  ['Pregúntele al restaurante, en español', 'no', 'si'],
  ['Con la cara de su restaurante', 'Plantilla', 'si'],
  ['Soporte por WhatsApp, de aquí', 'aveces', 'si'],
  ['Contrato', '1 a 3 años en algunos', 'Mes a mes'],
];

export const VITRINAS = [
  ['fonda', 'Antojitos La Esquina', 'Antojitos y comedor · Mixco', 'Mesas y mostrador, pequeño contribuyente.', ['Byron anula 3 veces más que el equipo', 'El guacamol subió: la tostada pierde margen', 'Pedidos de WhatsApp y domicilio', 'Semáforo del tope de pequeño contribuyente'], '#B5452B', '#FFF6E9', '#3B2620', 'Baloo 2'],
  ['altura', 'Café Volcán', 'Cafetería · Antigua Guatemala', 'Mostrador con nombre en el vaso.', ['Tamaño y tipo de leche en cada bebida', 'Alergia a nueces en banda roja', 'El cardamomo de Cobán subió 29 %', 'Lealtad con el teléfono'], '#2F5D50', '#F3EEE6', '#2A1E17', 'Young Serif'],
  ['ambar', 'Casa Ceiba', 'Restaurante formal · Zona 10', 'Meseros, tiempos y reservas.', ['Entradas, fuertes y postres que marcha el mesero', 'Reservas con anticipo', 'Propina sugerida de 10 % repartida por puntos', 'Carta elegante sin fotos'], '#1F3A2E', '#F7F4EC', '#1B2620', 'Cormorant Garamond'],
];

export const PRECIOS = {
  esencial: { n: 'Esencial', para: 'Comedores, cafeterías y negocios de una caja.', ini: 3500, mes: 550, x: ['Carta con QR, alérgenos y agotados', 'Caja, mesas y pantalla de cocina', 'Cuenta dividida por platillo o en partes', 'PIN y bitácora para anular, cuadre a ciegas', 'Sigue sin internet en cada aparato', 'Resumen de la noche por WhatsApp', 'Su marca: colores, letra y carta'] },
  completo: { n: 'Completo', para: 'El restaurante que quiere ganar más con lo que ya vende.', ini: 7500, mes: 1050, rec: true, x: ['<b>Todo lo del Esencial</b>', '<b>Radar antifraude</b> por persona', '<b>Ganancia por plato</b> e ingeniería de menú', 'Inventario: debería haber vs. hay, merma y <b>compra sugerida</b>', 'Pedidos propios por WhatsApp y domicilio', 'Lealtad, encuestas y reservas con anticipo', 'Personal, IGSS y propinas por puntos', '<b>Impuestos al día</b>: semáforo, IVA y reporte para el contador', '<b>Pregúntele al restaurante</b>'] },
  cadena: { n: 'Cadena', para: 'Dos o más sucursales.', ini: 15000, mes: 2100, suc: 800, x: ['<b>Todo lo del Completo</b>', 'Tablero de todas las sucursales', 'Recetas y costos centralizados', 'Compras consolidadas por proveedor', 'Kit sin luz con servidor en cada local (equipo aparte)', 'Roles por sucursal y gerente general', 'Precio por sucursal adicional'] },
};
export const COMPRA_UNICA = { ini: 45000, mes: 850 };

export const EXTRAS = [
  { id: 'kit', n: 'Kit sin luz', d: 'UPS, router y servidor del local, instalado y configurado.', ini: 3900, on: true },
  { id: 'wa', n: 'WhatsApp oficial automático', d: 'Resumen, pedidos y recordatorios sin tocar el teléfono. Meta cobra aparte por conversación.', mes: 250 },
  { id: 'carga', n: 'Carga de carta y recetas', d: 'Hasta 80 platillos con cantidades y costos.', ini: 1200, on: true },
  { id: 'sensor', n: 'Sensor de temperatura', d: 'Por refrigerador; avisa solo si se pasa.', ini: 450 },
  { id: 'gt', n: 'Dominio .com.gt', d: 'Además del .com incluido.', anual: 380 },
  { id: 'capa', n: 'Capacitación extra', d: 'Otra sesión de 2 horas en el local.', ini: 350 },
];

export const FAQ = [
  ['¿Qué pasa si se va el internet?', 'La caja sigue cobrando y la cocina sigue recibiendo. Cada cobro se guarda en el local y sube solo a la nube cuando vuelve la conexión.'],
  ['¿Y si se va la luz?', 'Con el kit, el UPS mantiene el módem, el servidor del local y la impresora. Las tablets y celulares tienen su batería. Si vuelve la luz pero no el internet, un celular comparte señal.'],
  ['¿Tengo que comprar computadoras?', 'No. Funciona en los celulares y tablets que ya tiene. Para la cocina conviene una tablet y para la caja, una impresora térmica.'],
  ['¿Le sirve a mi contador?', 'Sí. Cada mes sale el reporte de ventas por día, forma de pago y canal, la planilla con IGSS y, si es pequeño contribuyente, cuánto lleva del tope.'],
  ['¿El radar acusa a mis empleados?', 'No. Compara a cada persona con el promedio del equipo y le dice dónde mirar. La decisión siempre es suya.'],
  ['¿Se conecta con PedidosYa?', 'PedidosYa tiene una conexión oficial para sistemas de caja, pero pide aprobarse como socio. La dejamos para una segunda etapa. Mientras tanto, el sistema le ayuda a pasar clientes de la app a su propio WhatsApp.'],
  ['¿Puedo empezar con el Esencial y subir después?', 'Sí. Lo pagado de arranque se abona y solo paga la diferencia.'],
  ['¿Los datos son míos?', 'Sí. Sus ventas, recetas, clientes y dominio son del restaurante. Si un día se va, se los entregamos completos.'],
  ['¿Hay contrato de años?', 'No. Es mes a mes. Se queda porque le sirve.'],
  ['¿Cuánto tarda en estar listo?', 'Entre tres y cinco semanas desde la visita, según el tamaño de la carta y si lleva kit sin luz.'],
];

export const DIA = [
  ['07:30', 'Apertura', 'Cocina', 'La lista de apertura pide foto del refrigerador. El sensor marca 4 °C y lo anota solo.'],
  ['10:45', 'Compras', 'Dueño', 'El sistema sugiere 14 lb de pollo y 3 cajas de aguacate: viene quincena y el viernes se llena.'],
  ['13:10', 'Hora pico', 'Mesa 6', 'Piden desde el QR. La alergia al maní llega a la cocina en una banda roja.'],
  ['13:28', 'Cocina', 'Pase', 'La mesa 4 lleva 18 minutos. La pantalla la pone en rojo antes de que reclamen.'],
  ['16:40', 'Se va la luz', 'Todo el local', 'El UPS sostiene servidor e impresora. La caja sigue cobrando y la cocina sigue recibiendo.'],
  ['19:15', 'Caja', 'Byron', 'Quiere anular una cuenta ya cobrada. Le pide PIN de gerente y queda en la bitácora.'],
  ['21:50', 'Cierre', 'Cajera', 'Cuadre a ciegas: cuenta el efectivo sin ver cuánto debería haber. Diferencia: Q 0.00.'],
  ['22:05', 'Su WhatsApp', 'Usted', 'Ventas del día, el plato que más dejó, dos anulaciones con nombre y las propinas listas para repartir.'],
];

export const PANTALLAS_DUENIO = [
  ['hoy', 'Hoy', 'Lo que pide su atención, en una sola pantalla.'],
  ['fraude', 'Antifraude', 'Quién anula o regala más que el equipo, y si fue después de cobrar.'],
  ['ganancia', 'Ganancia por plato', 'Cuánto le deja cada platillo con el costo de hoy.'],
  ['menu', 'Ingeniería de menú', 'Qué platos subir, empujar o quitar.'],
  ['inventario', 'Inventario', 'Lo que debería haber contra lo que hay, en quetzales.'],
  ['sat', 'Impuestos', 'El semáforo del tope y el reporte para su contador.'],
  ['pregunta', 'Pregúntele', 'Pregunte en español; responde con sus números.'],
];

export const RECUPERA = {
  ventas: 80000,
  lineas: [
    ['Robo hormiga', 'Se estima en 4 % de las ventas (Q 3,200.00). Con PIN, bitácora y radar suponemos que se corta a la mitad.', 1600],
    ['Merma', 'Compras de comida al 32 % de las ventas y 8 % a la basura (Q 2,048.00). Medirla la baja cerca de la mitad (Leanpath).', 1024],
    ['Precios al día', 'Subir a tiempo los platos que perdieron margen: 1 % de las ventas.', 800],
    ['Pedidos sin app', '25 pedidos al mes pasan de la app a su WhatsApp, con ticket de Q 110.00 y sin la comisión de 28 %.', 770],
  ],
};

export const CONFIANZA = [
  ['check', 'Un mes de ajustes sin costo', 'Después de arrancar, lo que haya que mover se mueve sin cobrarle.'],
  ['documento', 'Mes a mes', 'Sin contrato de años. Se queda porque le sirve.'],
  ['lock', 'Sus datos son suyos', 'Ventas, recetas y clientes. Si un día se va, se los entregamos completos.'],
  ['chat', 'Una persona de aquí', 'Soporte por WhatsApp con alguien que conoce su local, en español.'],
];
