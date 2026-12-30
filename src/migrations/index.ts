import * as migration_20261230_121832_inicial from './20261230_121832_inicial';

export const migrations = [
  {
    up: migration_20261230_121832_inicial.up,
    down: migration_20261230_121832_inicial.down,
    name: '20261230_121832_inicial'
  },
];
