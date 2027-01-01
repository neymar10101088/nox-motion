import { writeFileSync } from 'node:fs';
import { z } from 'zod';
import { scriptSchema } from '../src/engine/schema';

const schema = z.toJSONSchema(scriptSchema, { io: 'input', target: 'draft-7' });
writeFileSync('script.schema.json', JSON.stringify(schema, null, 2) + '\n');
