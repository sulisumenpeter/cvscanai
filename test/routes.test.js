const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../server');

test('Express routes validate input and Gemini output', async t => {
  const server = app.listen(0, '127.0.0.1');
  await require('node:events').once(server, 'listening');
  t.after(() => server.close());
  const request = global.fetch;
  process.env.GEMINI_API_KEY = 'test';
  delete process.env.CEREBRAS_API_KEY;
  const post = (route, cv = 'Résumé') => request(
    'http://127.0.0.1:' + server.address().port + '/api/' + route,
    {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({cv, jd:'Engineer'})}
  );
  const results = {
    analyze: { score:80, matched_keywords:[], missing_keywords:[], strengths:[], improvements:[] },
    interview: {technical:['A'], behavioral:['B'], role_specific:['C']},
    matcher: {match_percentage:70, matching_skills:[], missing_skills:[], relevant_experience:'A', areas_to_strengthen:'B'},
    coverletter: {cover_letter:'Dear team'}
  };
  for (const [route, result] of Object.entries(results)) {
    await t.test(route, async () => {
      let calls = 0;
      t.mock.method(global, 'fetch', async () => {
        const text = JSON.stringify(++calls === 1 ? {score:150} : result);
        return Response.json({candidates:[{content:{parts:[{text}]}}]});
      });
      assert.equal((await post(route, ' ')).status, 400);
      assert.equal((await post(route, {})).status, 400);
      assert.equal((await post(route, 'x'.repeat(100001))).status, 413);
      assert.deepEqual(await (await post(route)).json(), result);
      assert.equal(calls, 2);
      t.mock.restoreAll();
    });
  }
  t.mock.method(global, 'fetch', async () => { throw Error('private provider details'); });
  const failure = await post('analyze');
  assert.equal(failure.status, 503);
  assert.doesNotMatch(await failure.text(), /private/);
  for (let i = 0; i < 3; i++) assert.equal((await post('analyze')).status, 503);
  assert.equal((await post('analyze')).status, 429);
});
