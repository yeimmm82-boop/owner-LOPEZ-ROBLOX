/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AvatarItem, Experience, Friend, Group, Notification } from './types';

// Palette of colors for custom skins
export const SKIN_COLORS = [
  '#FCD34D', // Classic Roblox Yellow
  '#F97316', // Orange
  '#3B82F6', // Blue
  '#10B981', // Green
  '#EF4444', // Red
  '#EC4899', // Pink
  '#8B5CF6', // Purple
  '#1F2937', // Dark Gray
  '#F3F4F6', // Off-white
  '#D1A378', // Light skin tone
  '#A0522D', // Medium brown skin tone
  '#4A2C11'  // Dark brown skin tone
];

export const INITIAL_CATALOG: AvatarItem[] = [
  // Sombreros (Hats)
  {
    id: 'hat_1',
    name: 'Corona Imperial LOPEZ',
    category: 'hats',
    price: 1500,
    currency: 'robux',
    imageUrl: '👑',
    description: 'La corona dorada oficial de la comunidad LOPEZ ROBLOX. Solo para la realeza.',
    rarity: 'Legendary'
  },
  {
    id: 'hat_2',
    name: 'Gorra de Visera Clásica',
    category: 'hats',
    price: 50,
    currency: 'tickets',
    imageUrl: '🧢',
    description: 'Sencilla, deportiva y perfecta para cualquier aventura bloque de owner LOPEZ ROBLOX.',
    rarity: 'Common'
  },
  {
    id: 'hat_3',
    name: 'Sombrero de Copa del Creador',
    category: 'hats',
    price: 450,
    currency: 'robux',
    imageUrl: '🎩',
    description: 'Diseño elegante con acabados de oro puro para el distinguido jugador.',
    rarity: 'Rare'
  },
  {
    id: 'hat_4',
    name: 'Casco Táctico Cyber-Militar',
    category: 'hats',
    price: 800,
    currency: 'robux',
    imageUrl: '🪖',
    description: 'Equipado con un visor HUD simulado para misiones de alto secreto.',
    rarity: 'Epic'
  },

  // Camisas (Shirts)
  {
    id: 'shirt_1',
    name: 'Esmoquin de Gala LOPEZ',
    category: 'shirts',
    price: 300,
    currency: 'robux',
    imageUrl: '👔',
    description: 'Vístete para impresionar con el elegante esmoquin negro con detalles carmesí.',
    rarity: 'Epic'
  },
  {
    id: 'shirt_2',
    name: 'Camisa Deportiva de Rayas',
    category: 'shirts',
    price: 25,
    currency: 'tickets',
    imageUrl: '👕',
    description: 'Camiseta clásica roja y blanca para actividades físicas.',
    rarity: 'Common'
  },
  {
    id: 'shirt_3',
    name: 'Armadura del Vacío',
    category: 'shirts',
    price: 600,
    currency: 'robux',
    imageUrl: '🛡️',
    description: 'Forjada en los límites del universo LOPEZ. Ofrece protección espiritual.',
    rarity: 'Legendary'
  },

  // Pantalones (Pants)
  {
    id: 'pants_1',
    name: 'Pantalones de Esmoquin Negros',
    category: 'pants',
    price: 150,
    currency: 'robux',
    imageUrl: '👖',
    description: 'El juego perfecto para el Esmoquin de Gala LOPEZ.',
    rarity: 'Rare'
  },
  {
    id: 'pants_2',
    name: 'Vaqueros Azules con Cadena',
    category: 'pants',
    price: 30,
    currency: 'tickets',
    imageUrl: '👖',
    description: 'Vaqueros lavados a la piedra con una elegante cadena de metal decorativa.',
    rarity: 'Common'
  },
  {
    id: 'pants_3',
    name: 'Grebas de Guerrero Cósmico',
    category: 'pants',
    price: 500,
    currency: 'robux',
    imageUrl: '🦿',
    description: 'Parte de la armadura cósmica protectora con propulsores de iones inactivos.',
    rarity: 'Legendary'
  },

  // Cabello (Hair)
  {
    id: 'hair_1',
    name: 'Cabello de Flama Azul',
    category: 'hair',
    price: 350,
    currency: 'robux',
    imageUrl: '🔥',
    description: 'Un peinado ardiente con tintes celestes brillantes que desafía la gravedad.',
    rarity: 'Epic'
  },
  {
    id: 'hair_2',
    name: 'Corte Emo Clásico',
    category: 'hair',
    price: 40,
    currency: 'tickets',
    imageUrl: '💇',
    description: 'El clásico cabello largo cubriendo un ojo. Nunca pasa de moda.',
    rarity: 'Common'
  },
  {
    id: 'hair_3',
    name: 'Cabello Rubio Estelar',
    category: 'hair',
    price: 200,
    currency: 'robux',
    imageUrl: '👱',
    description: 'Luminoso, bien peinado e irradia pura energía positiva.',
    rarity: 'Rare'
  },

  // Caras (Faces)
  {
    id: 'face_1',
    name: 'Sonrisa de Campeón',
    category: 'faces',
    price: 15,
    currency: 'tickets',
    imageUrl: '😀',
    description: 'Muestra a todos tu eterna victoria en las arenas de juego.',
    rarity: 'Common'
  },
  {
    id: 'face_2',
    name: 'Gafas de Sol de Agente Secreto',
    category: 'faces',
    price: 120,
    currency: 'robux',
    imageUrl: '🕶️',
    description: '¿Miras fijamente a la explosión? No te preocupes, tus ojos están protegidos.',
    rarity: 'Rare'
  },
  {
    id: 'face_3',
    name: 'Cara de Demonio del Fuego',
    category: 'faces',
    price: 1000,
    currency: 'robux',
    imageUrl: '😈',
    description: 'Una sonrisa maliciosa con ojos brillantes que destellan fuego interior.',
    rarity: 'Legendary'
  },

  // Accesorios (Accessories)
  {
    id: 'acc_1',
    name: 'Alas del Dragón Dorado',
    category: 'accessories',
    price: 2500,
    currency: 'robux',
    imageUrl: '🪶',
    description: 'Un majestuoso par de alas doradas mecánicas para tu espalda.',
    rarity: 'Limited'
  },
  {
    id: 'acc_2',
    name: 'Espada de Energía LOPEZ',
    category: 'accessories',
    price: 900,
    currency: 'robux',
    imageUrl: '⚔️',
    description: 'La legendaria katana de plasma verde de owner LOPEZ ROBLOX.',
    rarity: 'Legendary'
  },
  {
    id: 'acc_3',
    name: 'Mochila de Cohete Experimental',
    category: 'accessories',
    price: 500,
    currency: 'robux',
    imageUrl: '🚀',
    description: 'Mochila propulsora animada. (La función de vuelo se activa en experiencias compatibles).',
    rarity: 'Epic'
  },
  {
    id: 'acc_4',
    name: 'Auriculares Gamer RGB',
    category: 'accessories',
    price: 100,
    currency: 'tickets',
    imageUrl: '🎧',
    description: 'Auriculares circumaurales inalámbricos con luces RGB de arcoíris simuladas.',
    rarity: 'Rare'
  }
];

export const INITIAL_EXPERIENCES: Experience[] = [
  {
    id: 'exp_1',
    name: 'Super Blox Tycoon: Lopez Edition',
    title: 'Super Blox Tycoon: Lopez Edition',
    creator: 'Lopez Studios Inc.',
    visits: '14.2M+',
    rating: 94,
    activePlayers: 4820,
    description: '¡Construye la fábrica de bloques más grande del servidor, desbloquea katanas de plasma súper poderosas y domina la tabla de clasificación con tus amigos! En esta versión especial de Lopez Edition, puedes conseguir tickets extra cada 5 minutos de juego.',
    thumbnailUrl: '🏭',
    bannerUrl: '🎮',
    genre: 'Tycoon',
    maxPlayers: 12
  },
  {
    id: 'exp_2',
    name: 'Robo-Obby: El Escape del Volcán',
    title: 'Robo-Obby: El Escape del Volcán',
    creator: 'owner LOPEZ Core Devs',
    visits: '8.5M+',
    rating: 88,
    activePlayers: 2150,
    description: '¿Tienes las habilidades para superar 50 niveles de lava ardiente, plataformas móviles y saltos imposibles? ¡Consigue la medalla del volcán dorado al completar el obby y compra sombreros exclusivos con tus tickets ganados!',
    thumbnailUrl: '🌋',
    bannerUrl: '🏃',
    genre: 'Obby',
    maxPlayers: 24
  },
  {
    id: 'exp_3',
    name: 'Arenas del Infinito: PvP Combat',
    title: 'Arenas del Infinito: PvP Combat',
    creator: 'LOPEZ Gladiators',
    visits: '2.1M+',
    rating: 91,
    activePlayers: 940,
    description: 'Batallas de acción rápida 4v4 en tiempo real utilizando las espadas del marketplace. Elige tu equipamiento de avatar antes de entrar y demuestra quién es el verdadero guerrero en el coliseo de owner LOPEZ.',
    thumbnailUrl: '⚔️',
    bannerUrl: '🏟️',
    genre: 'Combate',
    maxPlayers: 8
  },
  {
    id: 'exp_4',
    name: 'Adopta un Bloque de Mascota',
    title: 'Adopta un Bloque de Mascota',
    creator: 'Tiny Blox Co.',
    visits: '23.4M+',
    rating: 96,
    activePlayers: 12450,
    description: '¡Explora una isla tropical paradisíaca, adopta adorables bloques de mascotas con rasgos genéticos únicos, y personaliza tu propio condominio flotante! Ideal para jugar de forma relajada y socializar.',
    thumbnailUrl: '🐶',
    bannerUrl: '🏝️',
    genre: 'Rol / Social',
    maxPlayers: 30
  }
];

export const INITIAL_FRIENDS: Friend[] = [
  {
    id: 'friend_1',
    username: 'LopezRobloxCreator',
    displayName: 'Lopez Roblox Creator',
    avatarUrl: '👨‍💻',
    isOnline: true,
    activity: 'Desarrollando en Super Blox Tycoon'
  },
  {
    id: 'friend_2',
    username: 'GamerPro99',
    displayName: 'Gamer Pro',
    avatarUrl: '🎮',
    isOnline: true,
    activity: 'Jugando a Robo-Obby'
  },
  {
    id: 'friend_3',
    username: 'SofiaBlocks',
    displayName: 'Sofia B.',
    avatarUrl: '👧',
    isOnline: false
  },
  {
    id: 'friend_4',
    username: 'BuildMaster_X',
    displayName: 'Constructor X',
    avatarUrl: '👷',
    isOnline: false
  }
];

export const INITIAL_GROUPS: Group[] = [
  {
    id: 'group_1',
    name: 'Comunidad Oficial owner LOPEZ',
    description: 'El club de fans oficial para toda la familia de owner LOPEZ ROBLOX. ¡Únete para enterarte de códigos promocionales de Robux, adelantos de nuevas experiencias, pases de batalla gratis y promociones en el catálogo!',
    logoUrl: '🛡️',
    membersCount: 154820,
    shout: {
      author: 'LopezRobloxCreator',
      text: '¡Nueva espada de plasma verde añadida al editor de avatar! Cómprala en el marketplace.',
      timestamp: 'Hace 2 horas'
    },
    owner: 'LopezRobloxCreator',
    isJoined: true,
    wall: [
      {
        id: 'w1',
        author: 'GamerPro99',
        avatarUrl: '🎮',
        content: '¡Increíble plataforma! Me encanta el nuevo sistema de inventario y que la moneda LOPEZ sea tan fácil de conseguir.',
        timestamp: 'Hace 30 minutos'
      },
      {
        id: 'w2',
        author: 'SofiaBlocks',
        avatarUrl: '👧',
        content: '¿Cuándo sale la actualización del Obby del Volcán? ¡Ya pasé todos los niveles!',
        timestamp: 'Hace 1 hora'
      }
    ]
  },
  {
    id: 'group_2',
    name: 'Creadores de Contenido LOPEZ',
    description: 'Para todos los diseñadores de ropa de avatar, programadores de experiencias y creadores de mundos virtuales 3D en la red de owner LOPEZ ROBLOX.',
    logoUrl: '🎨',
    membersCount: 12340,
    shout: {
      author: 'BuildMaster_X',
      text: 'Buscamos diseñadores de sombreros de copa, pago en Robux al instante.',
      timestamp: 'Ayer'
    },
    owner: 'BuildMaster_X',
    isJoined: false,
    wall: []
  }
];

export const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: 'not_1',
    type: 'friend_request',
    title: 'Solicitud de Amistad',
    message: 'BloxNinja2026 te ha enviado una solicitud de amistad.',
    timestamp: 'Hace 5 min',
    read: false
  },
  {
    id: 'not_2',
    type: 'system',
    title: 'Bienvenido a owner LOPEZ ROBLOX',
    message: '¡Gracias por unirte a la experiencia definitiva! Se te han abonado 10,000 Robux y 500 tickets de bienvenida.',
    timestamp: 'Hace 1 hora',
    read: false
  },
  {
    id: 'not_3',
    type: 'group_invite',
    title: 'Invitación a Grupo',
    message: 'Has sido invitado a formar parte del grupo "Creadores de Contenido LOPEZ".',
    timestamp: 'Hace 1 día',
    read: true
  }
];
