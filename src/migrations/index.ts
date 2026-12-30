import * as migration_20261230_121832_inicial from './20261230_121832_inicial';
import * as migration_20261230_152336_poderes from './20261230_152336_poderes';

export const migrations = [
  {
    up: migration_20261230_121832_inicial.up,
    down: migration_20261230_121832_inicial.down,
    name: '20261230_121832_inicial',
  },
  {
    up: migration_20261230_152336_poderes.up,
    down: migration_20261230_152336_poderes.down,
    name: '20261230_152336_poderes'
  },
];
