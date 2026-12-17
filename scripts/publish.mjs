#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { stdin, stdout } from 'node:process'
import { fileURLToPath } from 'node:url'
import { parseEnv } from 'node:util'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const packagePath = join(root, 'package.json')
const configPath = join(root, 'env/.env.production')
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()

async function main() {
  let config
  try { config = parseEnv(readFileSync(configPath, 'utf8')) } catch { throw new Error('缺少 env/.env.production，请创建生产环境文件并配置部署信息。') }
  const host = config.DEPLOY_SSH_HOST || ''
  const user = config.DEPLOY_SSH_USER || ''
  const port = config.DEPLOY_SSH_PORT || '22'
  const password = config.DEPLOY_SSH_PASSWORD || ''
  if (!/^[a-zA-Z0-9_.-]+$/.test(host) || !/^[a-zA-Z0-9_.-]+$/.test(user) || !/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535 || !password) throw new Error('请在 env/.env.production 中正确配置 SSH 地址、用户名、端口和密码。')
  if (git('status', '--porcelain', '--untracked-files=normal')) throw new Error('工作区有未提交或未跟踪的文件，请先提交或妥善保存后再发布。')
  const branch = git('branch', '--show-current')
  if (!branch) throw new Error('当前处于游离 HEAD 状态，请先切换到发布分支。')
  let remote = 'origin'
  try { remote = git('config', '--get', `branch.${branch}.remote`) || 'origin' } catch { /* 未配置上游时使用 origin */ }
  if (remote === '.') throw new Error('请配置可推送的远程仓库。')
  git('remote', 'get-url', '--push', remote)
  git('var', 'GIT_AUTHOR_IDENT')
  git('var', 'GIT_COMMITTER_IDENT')
  const head = git('rev-parse', 'HEAD')
  const original = readFileSync(packagePath, 'utf8')
  const current = JSON.parse(original).version
  const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(current)
  if (!match) throw new Error('package.json 的版本必须为 X.Y.Z 格式。')
  const [major, minor, patch] = match.slice(1).map(Number)
  const choices = { 1: `${major}.${minor}.${patch + 1}`, 2: `${major}.${minor + 1}.0`, 3: `${major + 1}.0.0` }
  console.log(`当前版本：${current}\n  1. 补丁版本  ${choices[1]}\n  2. 次版本  ${choices[2]}\n  3. 主版本  ${choices[3]}`)
  const input = createInterface({ input: stdin, output: stdout })
  let choice
  try {
    while (!(choice in choices)) {
      choice = (await input.question('请选择发布版本 [1-3]：')).trim()
      if (!(choice in choices)) console.log('请输入 1 到 3 之间的编号。')
    }
  } finally { input.close() }
  const version = choices[choice]
  const tag = `v${version}`
  const localTag = spawnSync('git', ['show-ref', '--verify', '--quiet', `refs/tags/${tag}`], { cwd: root })
  if (localTag.status === 0) throw new Error(`本地标签 ${tag} 已存在。`)
  const remoteTag = spawnSync('git', ['ls-remote', '--exit-code', '--tags', remote, `refs/tags/${tag}`], { cwd: root, encoding: 'utf8' })
  if (remoteTag.status === 0) throw new Error(`远程标签 ${tag} 已存在。`)
  if (remoteTag.status !== 2) throw new Error(`无法检查远程标签：${remoteTag.stderr || remoteTag.error?.message || '未知错误'}`)
  const updated = original.replace(/("version"\s*:\s*")([^"]+)(")/, (_, prefix, _old, suffix) => `${prefix}${version}${suffix}`)
  if (JSON.parse(updated).version !== version) throw new Error('无法更新 package.json 版本。')
  const temp = mkdtempSync(join(tmpdir(), 'rengar-web-publish-'))
  let deployed = false
  try {
    const secret = join(temp, 'password')
    const askpass = join(temp, 'askpass')
    writeFileSync(secret, password, { mode: 0o600 })
    writeFileSync(askpass, '#!/bin/sh\nexec cat "$RENGAR_PASSWORD_FILE"\n', { mode: 0o700 })
    const env = { ...process.env, SSH_ASKPASS: askpass, SSH_ASKPASS_REQUIRE: 'force', DISPLAY: process.env.DISPLAY || ':0', RENGAR_PASSWORD_FILE: secret }
    writeFileSync(packagePath, updated)
    console.log(`开始部署版本 ${version}...`)
    execFileSync('bash', [join(root, 'deploy.sh'), `${user}@${host}`, port, version], { cwd: root, env, stdio: 'inherit' })
    deployed = true
  } catch (error) {
    if (!deployed) writeFileSync(packagePath, original)
    throw error
  } finally { rmSync(temp, { recursive: true, force: true }) }
  try {
    if (git('rev-parse', 'HEAD') !== head) throw new Error('部署期间 HEAD 发生变化。')
    const changes = git('status', '--porcelain', '--untracked-files=normal').split('\n').filter(Boolean)
    if (changes.some((line) => !/^ ?M package\.json$/.test(line))) throw new Error('部署期间工作区发生额外变化。')
    git('add', '--', 'package.json')
    git('commit', '-m', `chore(release): ${tag}`)
    git('tag', '-a', tag, '-m', `Release ${tag}`)
    console.log(`正在推送标签 ${tag} 到 ${remote}...`)
    execFileSync('git', ['push', remote, `refs/tags/${tag}:refs/tags/${tag}`], { cwd: root, stdio: 'inherit' })
  } catch (error) { throw new Error(`部署已成功，但 Git 发布未完成；请检查 Git 状态、标签 ${tag} 和远程 ${remote}：${error.message}`) }
  console.log(`版本 ${version} 部署成功，标签 ${tag} 已推送。`)
}

main().catch((error) => { console.error(`发布失败：${error.message}`); process.exitCode = 1 })
