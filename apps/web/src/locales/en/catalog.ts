import type { Shape } from '../shape'
import type vi from '../vi/catalog'

// Bản dịch tiếng Anh, nhóm "catalog": phải có đủ khóa của bản tiếng Việt.
const en: Shape<typeof vi> = {
  iconSets: {
    sprout: { name: 'Seed to bloom', levels: { '1': 'Seed', '2': 'Sprout', '3': 'Bud', '4': 'Opening', '5': 'In bloom' } },
    face: { name: 'Mood faces', levels: { '1': 'Awful', '2': 'A bit sad', '3': 'Okay', '4': 'Happy', '5': 'Great' } },
    moon: { name: 'Moon phases', levels: { '1': 'New moon', '2': 'Crescent', '3': 'Half moon', '4': 'Almost full', '5': 'Full moon' } },
    sakura: { name: 'Cherry blossom', levels: { '1': 'Fallen', '2': 'Wilted', '3': 'Budding', '4': 'Blooming', '5': 'Radiant' } },
    sun: { name: 'Weather sun', levels: { '1': 'Thunderstorm', '2': 'Cloudy', '3': 'Partly cloudy', '4': 'Sunny', '5': 'Radiant' } },
    bean: { name: 'Little bean', levels: { '1': 'Crying', '2': 'Sad', '3': 'Okay', '4': 'Happy', '5': 'Delighted' } },
    candle: { name: 'Candle', levels: { '1': 'Smoke', '2': 'Ember', '3': 'Small flame', '4': 'Steady flame', '5': 'Aglow' } },
    cat: { name: 'Kitten', levels: { '1': 'Curled up', '2': 'Lying low', '3': 'Sitting still', '4': 'Cheerful', '5': 'Leaping' } },
    kite: { name: 'Kite', levels: { '1': 'At rest', '2': 'Not up yet', '3': 'Taking off', '4': 'Flying', '5': 'Soaring' } },
    tea: { name: 'Cup of tea', levels: { '1': 'Turned over', '2': 'A little', '3': 'Half full', '4': 'Warm', '5': 'Brimming' } },
    boat: { name: 'Sailboat', levels: { '1': 'Big waves', '2': 'Rocking', '3': 'At anchor', '4': 'Sails up', '5': 'Gliding' } },
    firefly: { name: 'Firefly', levels: { '1': 'Lights out', '2': 'Faint', '3': 'Glowing', '4': 'Bright', '5': 'Whole swarm' } },
  },
  flags: {
    blush: 'Blush',
    peach: 'Peach',
    butter: 'Butter',
    sage: 'Sage',
    mint: 'Mint',
    sky: 'Sky blue',
    periwinkle: 'Periwinkle',
    lavender: 'Lavender',
  },
  customFlag: 'Custom color',
}

export default en
