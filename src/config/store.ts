// Configuración centralizada del comercio.

export const storeConfig = {
  name: "BET Indumentaria",
  brandPrimary: "BET",
  brandSecondary: "INDUMENTARIA",
  tagline: "Indumentaria para Mujer, Hombre y Niños",
  description:
    "Catálogo online de indumentaria urbana y clásica para toda la familia. Precios claros, reserva de talles por WhatsApp y prueba sin compromiso en nuestro local físico.",
  announcement:
    "Ugarteche km 35 · Abiertos toda la semana · Reservá tu talle por WhatsApp",

  // Número en formato internacional para https://wa.me/ (Argentina: 549 + código de área + número sin 0 ni 15)
  whatsappNumber: "5492613450298",
  whatsappDisplay: "+54 9 261 345-0298",
  whatsappDefaultMessage:
    "Hola! Vi el catálogo web y quería hacer una consulta sobre prendas disponibles en el local.",

  // Ubicación y horarios del local físico
  address: "Calle San Martín km 35, Ugarteche, Luján de Cuyo",
  shortAddress: "Ugarteche km 35",
  neighborhood: "Ugarteche, Luján de Cuyo",
  hoursDetail: [
    "Lunes a Sábado: 09:00 a 13:00 y de 17:30 a 21:30 hs",
    "Domingos y feriados: 09:00 a 13:00 hs",
  ],

  // Enlaces externos
  googleMapsUrl:
    "https://maps.google.com/?q=Av.+Santa+Fe+2480,+Buenos+Aires,+Argentina",
  instagramUrl: "https://instagram.com/casaloma.indumentaria",
  instagramHandle: "@casaloma.indumentaria",

  // Medios de pago y beneficios comerciales
  paymentMethods: {
    cashOrTransfer: {
      title: "Efectivo y Transferencia",
      description:
        "Aboná en el local en efectivo, con Mercado Pago o transferencia bancaria.",
    },
    storePickup: {
      title: "Retiro y prueba sin compromiso",
      description:
        "Reservá tu talle por WhatsApp y probátelo tranquilo en nuestro local.",
    },
    schedule: {
      title: "Atención toda la semana",
      description:
        "Abiertos de lunes a sábado mañana y tarde, y domingos y feriados de 9 a 13 hs.",
    },
    summaryList: [
      "Efectivo",
      "Transferencia bancaria",
      "Mercado Pago",
      "Retiro y prueba sin compromiso en el local físico",
    ],
  },
} as const;

export type StoreConfig = typeof storeConfig;
