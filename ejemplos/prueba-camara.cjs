const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const editorial = path.resolve(__dirname, '../scripts/editorial.cjs')
const point = (u, x = 0, zoom = 1) => [u, x, 0, 0, zoom, 0, 0, 0]
function run(t, formato, escenas, duration = 12, preflight = true, espacial = true) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'viral-camara-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  fs.writeFileSync(path.join(dir, 'plan.json'), JSON.stringify({ formato, espacial, escenas }))
  if (!preflight) {
    const names = ['paper','logo','light','shade','cta','video','line','follow','net','social']
    escenas.forEach((q, i) => names.push('tit'+i, 'foto'+i))
    fs.writeFileSync(path.join(dir, 'datos.json'), JSON.stringify(Object.fromEntries(names.map(n=>[n, 1]))))
    fs.writeFileSync(path.join(dir, 'sub.json'), '[]')
    fs.writeFileSync(path.join(dir, 'contraste.json'), '[]')
  }
  const env = { ...process.env, TEMP_RPP: dir }
  delete env.PORTADA
  const r = spawnSync(process.execPath, [editorial, String(duration), ...(preflight ? ['--validar-camara'] : [])], { cwd: dir, env, encoding: 'utf8' })
  assert.ifError(r.error)
  const output = path.join(dir, 'plan')
  return { ...r, output: fs.existsSync(output) ? fs.readFileSync(output, 'utf8') : null }
}

for (const formato of ['vertical','horizontal']) {
  test(formato + ': prevalidación sin arte, clave válida a 0,90', t => {
    const r = run(t, formato, [{ inicio: 0, camara: [point(.12),point(.78),point(.9,500)] }])
    assert.equal(r.status, 0, r.stderr)
    assert.match(r.stdout, /6\.707 s/)
    assert.equal(r.output, null)
  })
  test(formato + ': clave tardía única, dos tardías y límite exacto', t => {
    for (const claves of [[point(.12),point(.78),point(1,500)],[point(.12),point(.96),point(1)],[point(.12),point(6.707/7.087)]]) {
      const r = run(t, formato, [{ inicio:0, camara:claves }])
      assert.notEqual(r.status, 0)
      assert.match(r.stderr, /Plano 1, clave de cámara (2|3).*antes de 6\.707 s/)
      assert.equal(r.output, null)
    }
  })
  test(formato + ': el movimiento explícito válido cambia el plan completo', t => {
    const a = run(t, formato, [{inicio:0, camara:[point(.12),point(.78),point(.9,500)]}],12,false)
    const b = run(t, formato, [{inicio:0, camara:[point(.12),point(.78),point(.9,-500)]}],12,false)
    assert.equal(a.status, 0, a.stderr)
    assert.equal(b.status, 0, b.stderr)
    assert.notEqual(a.output, b.output)
    assert.ok(a.output.includes('359 ') && b.output.includes('359 '), 'conservar el metraje de 12 s a 30 fps')
  })
  test(formato + ': el ajuste automático del último plano corto sigue válido', t => {
    const r = run(t, formato, [{inicio:0},{inicio:6.24}],12,false)
    assert.equal(r.status, 0, r.stderr)
    assert.ok(r.output)
  })
  test(formato + ': clave inválida y solapamiento entre planos', t => {
    const bad = run(t, formato, [{inicio:0,camara:[point(.12),point(.5,0,0)]}])
    assert.notEqual(bad.status,0)
    assert.match(bad.stderr,/Plano 1, clave de cámara 2.*zoom positivo/)
    const overlap = run(t, formato,[{inicio:0,camara:[point(.1),point(1)]},{inicio:3,camara:[point(0),point(.7)]}])
    assert.notEqual(overlap.status,0)
    assert.match(overlap.stderr,/Plano 2, clave explícita 1.*Plano 1, clave explícita 2/)
  })
  test(formato + ': montaje anterior conserva el plan', t => {
    const r = run(t, formato, [{inicio:0,arte:'fondo.png'}],12,false,false)
    assert.equal(r.status,0,r.stderr)
    assert.ok(r.output)
  })
}
