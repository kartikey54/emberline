// Entry: load the Meshy models first, then start the game.
import { loadModels } from './models.js';
loadModels().catch((e) => { console.warn('models', e); return null; }).then(() => import('./main.js'));
