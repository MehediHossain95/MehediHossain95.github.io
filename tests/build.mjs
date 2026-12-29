import { build } from 'esbuild';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const outfile='assets/robot.js';
const verify=process.argv.includes('--check');
const result=await build({
  entryPoints:['src/robot.js'],bundle:true,format:'esm',platform:'browser',
  target:'es2022',minify:true,legalComments:'inline',outfile,write:!verify,
  banner:{js:'/* Generated with npm run build. Three.js license in three-license.txt. */'}
});
if (verify) {
  assert.ok((await readFile(outfile)).equals(result.outputFiles[0].contents),
    'Rebuild assets/robot.js using npm run build after changing the model.');
}
