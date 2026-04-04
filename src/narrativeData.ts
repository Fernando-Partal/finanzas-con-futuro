export type NarrativeEntry = {
  levelId: number
  intro: string[]
  outro: {
    success: string[]
    transition: string
  }
}

export const NARRATIVE: NarrativeEntry[] = [
  {
    levelId: 1,
    intro: [
      '¡Hola! Soy Cerdito, tu guia en esta aventura.',
      'Vamos a aprender juntos el valor del dinero.',
      'Primero, necesitas saber que es una NECESIDAD y que es un DESEO.',
      '¿Listo para practicar?',
    ],
    outro: {
      success: [
        '¡Genial! Ya sabes distinguir lo que necesitas de lo que deseas.',
        'Esa es la primera regla para usar bien el dinero.',
      ],
      transition: 'Siguiente parada: aprender cuanto cuestan las cosas...',
    },
  },
  {
    levelId: 2,
    intro: [
      'Ahora que sabes que comprar...',
      '¿Sabes cuanto cuestan las cosas en la tienda?',
      '¡Vamos a averiguarlo!',
    ],
    outro: {
      success: [
        '¡Muy bien! Ya conoces los precios del mercado.',
        'Saber cuanto cuestan las cosas te ayuda a planificar.',
      ],
      transition: 'Ahora vamos a aprender a ahorrar...',
    },
  },
  {
    levelId: 3,
    intro: [
      'A veces queremos algo que cuesta mas de lo que tenemos.',
      'Pero si ahorras un poquito cada semana...',
      '¡Puedes conseguir lo que quieras! Te enseno como.',
    ],
    outro: {
      success: [
        '¡Excelente! Ahora sabes planificar tus ahorros.',
        'La paciencia es el superpoder del ahorro.',
      ],
      transition: 'Vamos al mercado a buscar las mejores ofertas...',
    },
  },
  {
    levelId: 4,
    intro: [
      '¡Estamos en el mercado!',
      'Aqui el mismo producto puede tener distintos precios.',
      'Aprende a comparar para encontrar la MEJOR OFERTA.',
    ],
    outro: {
      success: [
        '¡Bravo! Ya eres un comprador inteligente.',
        'Comparar precios te ahorra mucho dinero.',
      ],
      transition: '¡Ultima prueba! Vamos a la caja...',
    },
  },
  {
    levelId: 5,
    intro: [
      '¡Ultima prueba!',
      'Cuando pagas en la tienda, tienes que comprobar que te devuelven el CAMBIO CORRECTO.',
      'Hoy tu eres el cajero. ¡A ver que tal lo haces!',
    ],
    outro: {
      success: [
        '¡FELICIDADES! Has completado todas las pruebas.',
        'Ahora sabes distinguir necesidades de deseos, conoces los precios, sabes ahorrar, comparar ofertas y dar el cambio correcto.',
        '¡Ya puedes ir al mercado como un profesional!',
      ],
      transition: '',
    },
  },
]

export function getNarrative(levelId: number): NarrativeEntry | undefined {
  return NARRATIVE.find((n) => n.levelId === levelId)
}
