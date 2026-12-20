// Export a tagged version outside the working tree so main can keep running.
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const {execFileSync, spawn} = require('node:child_process')
const week = process.argv[2]
if (!['1','2','3','4'].includes(week)) {
  console.error('Choose a milestone with npm run preview -- 1 (or 2, 3, 4).')
  process.exit(1)
}
const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'deeplog-week-' + week + '-'))
const env = {...process.env, PORT:'310'+week, MONGODB_URI:'', NODE_ENV:'development'}
const archive = execFileSync('git',['archive','--format=tar','milestone-'+week])
execFileSync('tar',['-xf','-'],{cwd,input:archive})
function npm(...args) {
  execFileSync('npm',args,{cwd,env,stdio:'inherit'})
}
npm('ci','--no-fund')
if (+week >= 3) npm('run','seed')
if (week === '4') npm('run','demo')
console.log('Temporary preview directory:',cwd)
const server = spawn(process.execPath,['server.js'],{cwd,env,stdio:'inherit'})
process.on('SIGINT', () => server.kill('SIGINT'))
server.on('exit',code => { process.exitCode = code || 0 })
