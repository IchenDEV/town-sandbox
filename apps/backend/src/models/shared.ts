import * as path from 'path';
import config from '../config/index.js';

export const DATA_DIR = config.dataDir;
export const WORLD_FILE = path.join(DATA_DIR, 'world.json');
export const LEGACY_AGENTS_DIR = path.join(DATA_DIR, 'agents');
