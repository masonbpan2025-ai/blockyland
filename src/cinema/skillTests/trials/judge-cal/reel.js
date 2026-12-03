// The BUILD_TRIALS reel of arm "judge-cal" (made by film/guides/tests/BUILD_TRIALS/tools/new-arm.mjs): the frozen harness with
// this arm's twelve shot modules. Do not edit: write the shots in ./shots/.
import { runReel } from '../harness/film.js';
import R01 from './shots/R01.js';
import R02 from './shots/R02.js';
import R03 from './shots/R03.js';
import R04 from './shots/R04.js';
import R05 from './shots/R05.js';
import R06 from './shots/R06.js';
import R07 from './shots/R07.js';
import R08 from './shots/R08.js';
import R09 from './shots/R09.js';
import R10 from './shots/R10.js';
import R11 from './shots/R11.js';
import R12 from './shots/R12.js';

await runReel({ arm: 'judge-cal', shots: [R01, R02, R03, R04, R05, R06, R07, R08, R09, R10, R11, R12] });
