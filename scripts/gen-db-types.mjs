// 로컬 Supabase 스키마로 packages/data/src/database.types.ts를 생성한다(pnpm db:types). 생성 결과에 헤더 주석을 붙이고 prettier로 맞춘다.
// CI가 이 결과를 커밋된 파일과 비교하므로, 같은 스키마면 항상 같은 파일이 나오게 생성·포맷을 한곳에 묶었다.

import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const OUTPUT = 'packages/data/src/database.types.ts';
const HEADER = `// Supabase DB 스키마 타입(테이블·RPC 인자/반환). supabase-js 클라이언트의 제네릭으로 쓴다.
// \`pnpm db:types\`로 supabase/migrations에서 생성한 파일이다 — 직접 고치지 말고 SQL을 바꾼 뒤 다시 생성한다.
`;

// Windows에서 pnpm(.cmd)을 띄우려면 셸이 필요하다. 인자는 모두 이 파일의 상수다.
const run = (args) => execSync(`pnpm exec ${args.join(' ')}`, { encoding: 'utf8' });

const generated = run(['supabase', 'gen', 'types', 'typescript', '--local', '--schema', 'public']);
writeFileSync(OUTPUT, `${HEADER}\n${generated.trimStart()}`);
run(['prettier', '--write', OUTPUT]);
