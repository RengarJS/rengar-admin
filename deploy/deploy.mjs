#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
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

function checkGitHubRemote(remote) {
  const url = git('remote', 'get-url', '--push', remote)
  const match =
    /^(?:git@github\.com:|ssh:\/\/git@github\.com\/|https:\/\/github\.com\/)([^/]+\/[^/]+?)(?:\.git)?\/?$/.exec(url)
  if (!match) throw new Error(`远程仓库不是支持的 GitHub 地址：${url}`)
}

function makeNotes(version) {
  const previous = spawnSync('git', ['describe', '--tags', '--abbrev=0', '--match', 'v[0-9]*', 'HEAD'], {
    cwd: root,
    encoding: 'utf8',
  })
  const revision = previous.status === 0 ? `${previous.stdout.trim()}..HEAD` : 'HEAD'
  const subjects = git('log', '--format=%s', revision)
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => s && !/^chore\(release\): v\d+\.\d+\.\d+$/.test(s))
  const groups = { 新功能: [], 问题修复: [], 其他变更: [] }
  for (const subject of subjects) {
    const match = /^(feat|fix)(?:\([^)]*\))?!?:\s*(.+)$/i.exec(subject)
    const category = !match ? '其他变更' : match[1].toLowerCase() === 'feat' ? '新功能' : '问题修复'
    groups[category].push(match ? match[2] : subject)
  }
  const lines = [`# v${version}`, '']
  for (const [category, entries] of Object.entries(groups)) {
    if (entries.length) lines.push(`## ${category}`, '', ...entries.map((entry) => `- ${entry}`), '')
  }
  if (!subjects.length) lines.push('## 更新内容', '', '- 此版本没有新的提交记录。', '')
  return lines.join('\n')
}

async function reviewNotes(input, notesPath) {
  while (true) {
    console.log(`\n更新日志预览：\n\n${readFileSync(notesPath, 'utf8')}`)
    const choice = (await input.question('确认更新日志？[y] 确认 / [e] 用 vim 编辑 / [n] 取消：')).trim().toLowerCase()
    if (choice === 'n') throw new Error('已取消发布，项目未修改。')
    if (choice === 'e') {
      execFileSync('vim', [notesPath], { cwd: root, stdio: 'inherit' })
    } else if (choice === 'y') {
      if (readFileSync(notesPath, 'utf8').trim()) return
      console.log('更新日志不能为空。')
    } else console.log('请输入 y、e 或 n。')
  }
}

async function main() {
  let config
  try {
    config = parseEnv(readFileSync(configPath, 'utf8'))
  } catch {
    throw new Error('缺少 env/.env.production，请创建生产环境文件并配置部署信息。')
  }
  const host = config.DEPLOY_SSH_HOST || ''
  const user = config.DEPLOY_SSH_USER || ''
  const port = config.DEPLOY_SSH_PORT || '22'
  const password = config.DEPLOY_SSH_PASSWORD || ''
  if (
    !/^[a-zA-Z0-9_.-]+$/.test(host) ||
    !/^[a-zA-Z0-9_.-]+$/.test(user) ||
    !/^\d+$/.test(port) ||
    Number(port) < 1 ||
    Number(port) > 65535 ||
    !password
  )
    throw new Error('请在 env/.env.production 中正确配置 SSH 地址、用户名、端口和密码。')
  if (git('status', '--porcelain', '--untracked-files=normal'))
    throw new Error('工作区有未提交或未跟踪的文件，请先提交或妥善保存后再发布。')
  const branch = git('branch', '--show-current')
  if (!branch) throw new Error('当前处于游离 HEAD 状态，请先切换到发布分支。')
  let remote = 'origin'
  try {
    remote = git('config', '--get', `branch.${branch}.remote`) || 'origin'
  } catch {
    /* 未配置上游时使用 origin */
  }
  if (remote === '.') throw new Error('请配置可推送的远程仓库。')
  git('remote', 'get-url', '--push', remote)
  checkGitHubRemote(remote)
  let remoteBranch = branch
  try {
    const mergeRef = git('config', '--get', `branch.${branch}.merge`)
    if (!mergeRef.startsWith('refs/heads/')) throw new Error('上游分支配置无效。')
    remoteBranch = mergeRef.slice('refs/heads/'.length)
  } catch (error) {
    if (error.message === '上游分支配置无效。') throw error
  }
  git('var', 'GIT_AUTHOR_IDENT')
  git('var', 'GIT_COMMITTER_IDENT')
  const head = git('rev-parse', 'HEAD')
  const original = readFileSync(packagePath, 'utf8')
  const current = JSON.parse(original).version
  const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(current)
  if (!match) throw new Error('package.json 的版本必须为 X.Y.Z 格式。')
  const [major, minor, patch] = match.slice(1).map(Number)
  const choices = { 1: `${major}.${minor}.${patch + 1}`, 2: `${major}.${minor + 1}.0`, 3: `${major + 1}.0.0` }
  console.log(
    `当前版本：${current}\n  1. 补丁版本  ${choices[1]}\n  2. 次版本  ${choices[2]}\n  3. 主版本  ${choices[3]}`,
  )
  const input = createInterface({ input: stdin, output: stdout })
  let choice
  while (!Object.hasOwn(choices, choice)) {
    choice = (await input.question('请选择发布版本 [1-3]：')).trim()
    if (!Object.hasOwn(choices, choice)) console.log('请输入 1 到 3 之间的编号。')
  }
  const version = choices[choice]
  const tag = `v${version}`
  const releaseNotesFile = `.github/release-notes/${tag}.md`
  const releaseNotesPath = join(root, releaseNotesFile)
  if (spawnSync('git', ['cat-file', '-e', `HEAD:${releaseNotesFile}`], { cwd: root }).status === 0) {
    input.close()
    throw new Error(`更新日志 ${releaseNotesFile} 已存在。`)
  }
  const localTag = spawnSync('git', ['show-ref', '--verify', '--quiet', `refs/tags/${tag}`], { cwd: root })
  if (localTag.status === 0) {
    input.close()
    throw new Error(`本地标签 ${tag} 已存在。`)
  }
  const remoteTag = spawnSync('git', ['ls-remote', '--exit-code', '--tags', remote, `refs/tags/${tag}`], {
    cwd: root,
    encoding: 'utf8',
  })
  if (remoteTag.status === 0) {
    input.close()
    throw new Error(`远程标签 ${tag} 已存在。`)
  }
  if (remoteTag.status !== 2) {
    input.close()
    throw new Error(`无法检查远程标签：${remoteTag.stderr || remoteTag.error?.message || '未知错误'}`)
  }
  const notesDir = mkdtempSync(join(tmpdir(), 'rengar-release-notes-'))
  const notesPath = join(notesDir, `${tag}.md`)
  try {
    writeFileSync(notesPath, makeNotes(version), { mode: 0o600 })
    await reviewNotes(input, notesPath)
  } catch (error) {
    rmSync(notesDir, { recursive: true, force: true })
    throw error
  } finally {
    input.close()
  }
  const updated = original.replace(
    /("version"\s*:\s*")([^"]+)(")/,
    (_, prefix, _old, suffix) => `${prefix}${version}${suffix}`,
  )
  if (JSON.parse(updated).version !== version) throw new Error('无法更新 package.json 版本。')
  const temp = mkdtempSync(join(tmpdir(), 'rengar-web-publish-'))
  let deployed = false
  try {
    const secret = join(temp, 'password')
    const askpass = join(temp, 'askpass')
    writeFileSync(secret, password, { mode: 0o600 })
    writeFileSync(askpass, '#!/bin/sh\nexec cat "$RENGAR_PASSWORD_FILE"\n', { mode: 0o700 })
    const env = {
      ...process.env,
      SSH_ASKPASS: askpass,
      SSH_ASKPASS_REQUIRE: 'force',
      DISPLAY: process.env.DISPLAY || ':0',
      RENGAR_PASSWORD_FILE: secret,
    }
    writeFileSync(packagePath, updated)
    console.log(`开始部署版本 ${version}...`)
    execFileSync('bash', [join(root, 'deploy/deploy.sh'), `${user}@${host}`, port, version], {
      cwd: root,
      env,
      stdio: 'inherit',
    })
    deployed = true
  } catch (error) {
    if (!deployed) {
      writeFileSync(packagePath, original)
      rmSync(notesDir, { recursive: true, force: true })
    }
    throw error
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
  try {
    if (git('rev-parse', 'HEAD') !== head) throw new Error('部署期间 HEAD 发生变化。')
    const changes = git('status', '--porcelain', '--untracked-files=normal').split('\n').filter(Boolean)
    if (changes.some((line) => !/^ ?M package\.json$/.test(line))) throw new Error('部署期间工作区发生额外变化。')
    mkdirSync(dirname(releaseNotesPath), { recursive: true })
    writeFileSync(releaseNotesPath, readFileSync(notesPath))
    git('add', '--', 'package.json', releaseNotesFile)
    git('commit', '-m', `chore(release): ${tag}`)
    git('tag', '-a', tag, '-m', `Release ${tag}`)
    console.log(`正在推送分支和标签 ${tag} 到 ${remote}...`)
    execFileSync(
      'git',
      ['push', '--atomic', remote, `HEAD:refs/heads/${remoteBranch}`, `refs/tags/${tag}:refs/tags/${tag}`],
      { cwd: root, stdio: 'inherit' },
    )
  } catch (error) {
    throw new Error(
      `部署已成功，但 GitHub 发布未完成；请检查 Git 状态、标签 ${tag} 和远程 ${remote}，更新日志保存在 ${notesPath}：${error.message}`,
    )
  }
  rmSync(notesDir, { recursive: true, force: true })
  console.log(`版本 ${version} 部署成功，分支和标签已推送；GitHub Actions 将自动创建 Release。`)
}

main().catch((error) => {
  console.error(`发布失败：${error.message}`)
  process.exitCode = 1
})
