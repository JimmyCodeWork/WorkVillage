import { expect, mock, test } from 'claude-code/testing'

import { decodeArchive } from '../src/core/archive'
import { createVillage } from '../src/core/world'

const BAND = {
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 24,
    bodyColumns: 100,
    scroll: { offset: 0, bodyRows: 23, contentRows: 0 },
    view: {},
  },
} as const

test('the band draws the village and follows the work', async ($, on) => {
  mock.clock(on, { now: 0 })
  mock.store(on)
  mock.env(on, { LANG: 'en_US.UTF-8' })
  on('session.root', () => ({ value: '/work/project' }))
  on('command.register', () => ({ value: { command: 'village' } }))
  on('session.start', (_$, e) => e)
  on('ui.toast', () => ({ value: undefined }))
  on('tool.call', () => ({ result: { filePath: '/x', oldString: '', newString: '' } as never }))

  await $.session.start({ cwd: '/work/project', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount({ plugin: 'workvillage', surface: 'terminal', ...BAND })
  expect(await ui.find({ key: 'village' })).toBeDefined()
  // The resources sit on a row above the picture.
  expect(await ui.find({ type: 'Text', text: /Camp/ })).toBeDefined()
  await ui.unmount()

  await $.tool.call({ tool: 'Edit', file_path: '/x', old_string: 'a', new_string: 'b' } as never)
  const stats = await $.command.run({ command: 'village', args: 'stats' } as never)
  expect(stats.text).toMatch(/Timber [1-9]|Stone [1-9]/)

  const desktop = await $.ui.mount({ plugin: 'workvillage', surface: 'desktop', ...BAND })
  expect(await desktop.find({ type: 'Svg' })).toBeDefined()
  await desktop.unmount()
})

test('a collapsed band keeps one quiet line, and the scene stops moving for it', async ($, on) => {
  const clock = mock.clock(on, { now: 0 })
  mock.store(on)
  mock.env(on, { LANG: 'en_US.UTF-8' })
  on('session.root', () => ({ value: '/work/collapse' }))
  on('command.register', () => ({ value: { command: 'village' } }))
  on('session.start', (_$, e) => e)
  let blits = 0
  on('ui.blit', () => {
    blits += 1
    return { value: {} }
  })

  await $.session.start({ cwd: '/work/collapse', surface: 'terminal', isInteractive: true })
  const COLLAPSED = { ...BAND, props: { ...BAND.props, isCollapsed: true } }
  for (const surface of ['terminal', 'desktop'] as const) {
    const band = await $.ui.mount({ plugin: 'workvillage', surface, ...COLLAPSED })
    expect(await band.find({ key: 'village' })).toBeUndefined()
    expect(await band.find({ type: 'Text', text: /Camp/ })).toBeDefined()
    await band.unmount()
  }

  const collapsed = await $.ui.mount({ plugin: 'workvillage', surface: 'terminal', ...COLLAPSED })
  await clock.advance(2000)
  expect(blits).toBe(0)
  await collapsed.unmount()

  const open = await $.ui.mount({ plugin: 'workvillage', surface: 'terminal', ...BAND })
  expect(await open.find({ key: 'village' })).toBeDefined()
  await clock.advance(2000)
  expect(blits).toBeGreaterThan(0)
  await open.unmount()
})

test('after a /clear or a resume the next conversation\'s village moves again', async ($, on) => {
  const clock = mock.clock(on, { now: 0 })
  mock.store(on)
  mock.env(on, { LANG: 'en_US.UTF-8' })
  on('session.root', () => ({ value: '/work/clear' }))
  on('command.register', () => ({ value: { command: 'village' } }))
  on('session.start', (_$, e) => e)
  on('session.end', (_$, e) => ({ sessionId: e.sessionId }))
  let blits = 0
  on('ui.blit', () => {
    blits += 1
    return { value: {} }
  })

  await $.session.start({ cwd: '/work/clear', surface: 'terminal', isInteractive: true })
  const first = await $.ui.mount({ plugin: 'workvillage', surface: 'terminal', ...BAND })
  await clock.advance(2000)
  expect(blits).toBeGreaterThan(0)
  await first.unmount()

  for (const reason of ['clear', 'resume'] as const) {
    // The process goes on with the next conversation, and no session.start comes for it.
    await $.session.end({ reason, sessionId: `ended-${reason}` } as never)
    const next = await $.ui.mount({ plugin: 'workvillage', surface: 'terminal', ...BAND })
    const before = blits
    await clock.advance(2000)
    expect(blits).toBeGreaterThan(before)
    await next.unmount()
  }
})

test('/village stats speaks Traditional Chinese under a zh_TW locale', async ($, on) => {
  mock.clock(on, { now: 0 })
  mock.store(on)
  mock.env(on, { LANG: 'zh_TW.UTF-8' })
  on('session.root', () => ({ value: '/work/other' }))
  on('command.register', () => ({ value: { command: 'village' } }))
  on('session.start', (_$, e) => e)

  await $.session.start({ cwd: '/work/other', surface: 'terminal', isInteractive: true })
  const out = await $.command.run({ command: 'village', args: 'stats' } as never)
  expect(out.text).toMatch(/營地/)
})

test('kitty and Ghostty draw half-size pixels as an image', async ($, on) => {
  mock.clock(on, { now: 0 })
  mock.store(on)
  mock.env(on, { LANG: 'en_US.UTF-8', TERM: 'xterm-kitty' })
  on('session.root', () => ({ value: '/work/kitty' }))
  on('command.register', () => ({ value: { command: 'village' } }))
  on('session.start', (_$, e) => e)

  await $.session.start({ cwd: '/work/kitty', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount({ plugin: 'workvillage', surface: 'terminal', ...BAND })
  const image = await ui.find({ type: 'Image', key: 'village' })
  expect(image).toBeDefined()
  expect(await ui.find({ type: 'Raster' })).toBeUndefined()
  await ui.unmount()
})

test('the mono palette draws the band in black and white', { options: { palette: 'mono' } }, async ($, on) => {
  mock.clock(on, { now: 0 })
  mock.store(on)
  mock.env(on, { LANG: 'en_US.UTF-8' })
  on('session.root', () => ({ value: '/work/mono' }))
  on('command.register', () => ({ value: { command: 'village' } }))
  on('session.start', (_$, e) => e)

  await $.session.start({ cwd: '/work/mono', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount({ plugin: 'workvillage', surface: 'terminal', ...BAND })
  expect(await ui.find({ type: 'Raster', key: 'village' })).toBeDefined()
  await ui.unmount()

  const desktop = await $.ui.mount({ plugin: 'workvillage', surface: 'desktop', ...BAND })
  const svg = await desktop.find({ type: 'Svg' })
  expect(JSON.stringify(svg)).toMatch(/#000000/)
  expect(JSON.stringify(svg)).not.toMatch(/fill=\\?"#(?!000000|ffffff)/)
  await desktop.unmount()
})

const SETTINGS_PANE = {
  component: 'Pane',
  requestId: 'workvillage-settings',
  props: {
    title: 'WorkVillage settings',
    isFocused: true,
    bodyColumns: 80,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 20, contentRows: 0 },
    view: {},
  },
} as const

test('the resources row above the village holds the settings button', async ($, on) => {
  mock.clock(on, { now: 0 })
  mock.store(on)
  mock.env(on, { LANG: 'en_US.UTF-8' })
  on('session.root', () => ({ value: '/work/settings' }))
  on('command.register', () => ({ value: { command: 'village' } }))
  on('session.start', (_$, e) => e)
  const opened: string[] = []
  on('ui.open', (_$, e) => {
    opened.push(e.id)
    return { value: { isPlaced: true } }
  })
  on('config.list', () => ({ value: [] }))
  const written: [string, unknown][] = []
  on('config.set', (_$, e) => {
    written.push([e.key, e.value])
    return { value: e.value }
  })

  await $.session.start({ cwd: '/work/settings', surface: 'terminal', isInteractive: true })
  for (const surface of ['terminal', 'desktop'] as const) {
    const band = await $.ui.mount({ plugin: 'workvillage', surface, ...BAND })
    const tree = JSON.stringify(await band.find({ type: 'Box' }))
    // The resources row comes first, the village under it.
    expect(tree.indexOf('"key":"header"')).toBeGreaterThan(-1)
    expect(tree.indexOf('"key":"header"')).toBeLessThan(tree.indexOf('"key":"village"'))
    const header = JSON.stringify(await band.find({ key: 'header' }))
    expect(header).toMatch(/Camp/)
    expect(header).toMatch(/"key":"settings"/)
    // A button, not a plain text link.
    expect(JSON.stringify(await band.find({ key: 'settings' }))).not.toMatch(/"plain":true/)
    if (surface === 'terminal') {
      await band.press({ key: 'settings' })
    } else {
      // On the desktop the button is a Client, so it can tell when the pointer rests on it.
      expect(JSON.stringify(await band.find({ key: 'settings' }))).toMatch(/settings-button/)
      await band.press({ key: 'open', in: 'settings' } as never)
    }
    expect(opened.at(-1)).toBe('workvillage-settings')
    await band.unmount()
  }

  const panel = await $.ui.mount({ plugin: 'workvillage', surface: 'terminal', ...SETTINGS_PANE })
  expect((await panel.findAll({ type: 'Select' })).length).toBe(5)
  expect(await panel.find({ key: 'link' })).toBeUndefined()
  await panel.press({ key: 'visibility' })
  expect(await panel.find({ type: 'Button', key: 'visibility', text: /Show the village/ })).toBeDefined()
  await panel.select({ key: 'palette', value: 'mono-dark' })
  expect(written).toEqual([['workvillage.palette', 'mono-dark']])
  await panel.unmount()

  const mobile = await $.ui.mount({ plugin: 'workvillage', surface: 'mobile', ...SETTINGS_PANE })
  await mobile.press({ key: 'size:medium' })
  expect(written.at(-1)).toEqual(['workvillage.size', 'medium'])
  await mobile.unmount()
})

test('the scene keeps its full width under the resources row', async ($, on) => {
  mock.clock(on, { now: 0 })
  mock.store(on)
  mock.env(on, { LANG: 'en_US.UTF-8' })
  on('session.root', () => ({ value: '/work/layout' }))
  on('command.register', () => ({ value: { command: 'village' } }))
  on('session.start', (_$, e) => e)

  await $.session.start({ cwd: '/work/layout', surface: 'desktop', isInteractive: true })
  const desktop = await $.ui.mount({ plugin: 'workvillage', surface: 'desktop', ...BAND })
  expect(JSON.stringify(await desktop.find({ key: 'village' }))).toMatch(/"flexShrink":0/)
  const width = Number(/"width":(\d+(?:\.\d+)?)/.exec(JSON.stringify(await desktop.find({ type: 'Svg' })))?.[1])
  expect(width).toBeGreaterThanOrEqual(450)
  await desktop.unmount()

  const terminal = await $.ui.mount({ plugin: 'workvillage', surface: 'terminal', ...BAND })
  expect(/"columns":(\d+)/.exec(JSON.stringify(await terminal.find({ type: 'Raster' })))?.[1]).toBe('100')
  expect(JSON.stringify(await terminal.find({ key: 'village' }))).not.toMatch(/"key":"settings"/)
  await terminal.unmount()
})

test('the animation never redraws the settings pane', async ($, on) => {
  const clock = mock.clock(on, { now: 0 })
  mock.store(on)
  mock.env(on, { LANG: 'en_US.UTF-8' })
  on('session.root', () => ({ value: '/work/flicker' }))
  on('command.register', () => ({ value: { command: 'village' } }))
  on('session.start', (_$, e) => e)
  let invalidated = 0
  on('ui.invalidate', () => {
    invalidated++
    return { value: undefined }
  })

  await $.session.start({ cwd: '/work/flicker', surface: 'desktop', isInteractive: true })
  const band = await $.ui.mount({ plugin: 'workvillage', surface: 'desktop', ...BAND })
  const panel = await $.ui.mount({ plugin: 'workvillage', surface: 'desktop', ...SETTINGS_PANE })
  await clock.advance(2000)
  // The scene moves by its own state, never by redrawing everything the plugin drew.
  expect(invalidated).toBe(0)
  await panel.unmount()
  await band.unmount()
})

test('a draw that comes before session.start still shows the village', async ($, on) => {
  // What a reload after a settings change can look like: the band is drawn
  // by the fresh module before session.start reaches it.
  mock.clock(on, { now: 0 })
  mock.store(on)
  mock.env(on, { LANG: 'en_US.UTF-8' })
  on('session.root', () => ({ value: '/work/reload' }))
  on('command.register', () => ({ value: { command: 'village' } }))

  const ui = await $.ui.mount({ plugin: 'workvillage', surface: 'terminal', ...BAND })
  expect(await ui.find({ type: 'Raster', key: 'village' })).toBeDefined()
  await ui.unmount()
})

test('the scene fills a wide band instead of leaving room on the right', async ($, on) => {
  mock.clock(on, { now: 0 })
  mock.store(on)
  mock.env(on, { LANG: 'en_US.UTF-8' })
  on('session.root', () => ({ value: '/work/wide' }))
  on('command.register', () => ({ value: { command: 'village' } }))
  on('session.start', (_$, e) => e)

  await $.session.start({ cwd: '/work/wide', surface: 'terminal', isInteractive: true })
  const wide = { ...BAND, props: { ...BAND.props, bodyColumns: 200 } }
  const terminal = await $.ui.mount({ plugin: 'workvillage', surface: 'terminal', ...wide })
  expect(/"columns":(\d+)/.exec(JSON.stringify(await terminal.find({ type: 'Raster' })))?.[1]).toBe('200')
  await terminal.unmount()

  const desktop = await $.ui.mount({ plugin: 'workvillage', surface: 'desktop', ...wide })
  const svg = JSON.stringify(await desktop.find({ type: 'Svg' }))
  expect(Number(/"width":(\d+(?:\.\d+)?)/.exec(svg)?.[1])).toBe(960)
  expect(JSON.stringify(await desktop.find({ key: 'village' }))).toMatch(/"alignItems":"center"/)
  await desktop.unmount()
})


test('a choice in the settings pane applies at once and does not snap back', async ($, on) => {
  mock.clock(on, { now: 0 })
  mock.store(on)
  mock.env(on, { LANG: 'en_US.UTF-8' })
  on('session.root', () => ({ value: '/work/choose' }))
  on('command.register', () => ({ value: { command: 'village' } }))
  on('session.start', (_$, e) => e)
  on('ui.toast', () => ({ value: undefined }))
  on('config.list', () => ({ value: [] }))
  // The engine refuses to store it: the choice must still hold for the session.
  on('config.set', () => ({ deny: 'not stored here' }))

  await $.session.start({ cwd: '/work/choose', surface: 'desktop', isInteractive: true })
  const panel = await $.ui.mount({ plugin: 'workvillage', surface: 'desktop', ...SETTINGS_PANE })
  await panel.select({ key: 'palette', value: 'mono-dark' })
  expect(JSON.stringify(await panel.find({ type: 'Select', key: 'palette' }))).toMatch(/"value":"mono-dark"/)
  await panel.unmount()

  const band = await $.ui.mount({ plugin: 'workvillage', surface: 'desktop', ...BAND })
  const svg = JSON.stringify(await band.find({ type: 'Svg' }))
  expect(svg).toMatch(/#000000/)
  expect(svg).not.toMatch(/fill=\\?"#(?!000000|ffffff)/)
  await band.unmount()
})

test('the scene holds still while the settings pane is open', async ($, on) => {
  const clock = mock.clock(on, { now: 0 })
  mock.store(on)
  mock.env(on, { LANG: 'en_US.UTF-8' })
  on('session.root', () => ({ value: '/work/still' }))
  on('command.register', () => ({ value: { command: 'village' } }))
  on('session.start', (_$, e) => e)
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.close', () => ({ value: undefined }))
  let frames = 0
  on('state.set', (_$, e, next) => {
    if ((e as { key?: string }).key === 'frame') frames++
    return next(e)
  })

  await $.session.start({ cwd: '/work/still', surface: 'desktop', isInteractive: true })
  const band = await $.ui.mount({ plugin: 'workvillage', surface: 'desktop', ...BAND })
  await clock.advance(2000)
  expect(frames).toBeGreaterThan(0)

  await band.post({ type: 'open' }, { in: 'settings' })
  const panel = await $.ui.mount({ plugin: 'workvillage', surface: 'desktop', ...SETTINGS_PANE })
  const before = frames
  await clock.advance(2000)
  expect(frames).toBe(before)

  // Done closes the pane and the scene moves again.
  await panel.press({ key: 'done' })
  await clock.advance(2000)
  expect(frames).toBeGreaterThan(before)
  await panel.unmount()
  await band.unmount()
})

test('the scene holds still while the pointer rests on the Settings button', async ($, on) => {
  const clock = mock.clock(on, { now: 0 })
  mock.store(on)
  mock.env(on, { LANG: 'en_US.UTF-8' })
  on('session.root', () => ({ value: '/work/hover' }))
  on('command.register', () => ({ value: { command: 'village' } }))
  on('session.start', (_$, e) => e)
  let frames = 0
  on('state.set', (_$, e, next) => {
    if ((e as { key?: string }).key === 'frame') frames++
    return next(e)
  })

  await $.session.start({ cwd: '/work/hover', surface: 'desktop', isInteractive: true })
  const band = await $.ui.mount({ plugin: 'workvillage', surface: 'desktop', ...BAND })
  await clock.advance(2000)
  expect(frames).toBeGreaterThan(0)

  await band.pointer({ type: 'enter', x: 1, y: 0, in: 'settings' })
  const before = frames
  await clock.advance(2000)
  expect(frames).toBe(before)

  await band.pointer({ type: 'leave', x: 1, y: 0, in: 'settings' })
  await clock.advance(2000)
  expect(frames).toBeGreaterThan(before)
  await band.unmount()
})

test('the settings pane copies a village and imports one back, with undo', async ($, on) => {
  mock.clock(on, { now: 0 })
  mock.store(on)
  mock.env(on, { LANG: 'en_US.UTF-8' })
  on('session.root', () => ({ value: '/work/data' }))
  on('command.register', () => ({ value: { command: 'village' } }))
  on('session.start', (_$, e) => e)
  on('ui.toast', () => ({ value: undefined }))
  on('tool.call', () => ({ result: { filePath: '/x', oldString: '', newString: '' } as never }))
  const copied: string[] = []
  on('ui.copy', (_$, e) => {
    copied.push(e.text)
    return { value: { isCopied: true } }
  })

  await $.session.start({ cwd: '/work/data', surface: 'terminal', isInteractive: true })
  for (let i = 0; i < 30; i++) await $.tool.call({ tool: 'Edit', file_path: '/x', old_string: 'a', new_string: 'b' } as never)
  const before = (await $.command.run({ command: 'village', args: 'stats' } as never)).text ?? ''

  for (const surface of ['terminal', 'desktop'] as const) {
    const panel = await $.ui.mount({ plugin: 'workvillage', surface, ...SETTINGS_PANE })
    await panel.press({ key: 'export-village' })
    expect(await panel.find({ type: 'Text', text: /Copied the export code/ })).toBeDefined()
    await panel.unmount()
  }
  const code = copied.at(-1)!
  expect(code).toMatch(/^WV1\./)

  await $.command.run({ command: 'village', args: 'reset confirm' } as never)
  expect((await $.command.run({ command: 'village', args: 'stats' } as never)).text).toMatch(/Edits 0/)

  const panel = await $.ui.mount({ plugin: 'workvillage', surface: 'terminal', ...SETTINGS_PANE })
  await panel.input({ key: 'import', text: 'not a code' })
  expect(await panel.find({ type: 'Text', text: /not a WorkVillage export code/ })).toBeDefined()
  expect(await panel.find({ key: 'import-confirm' })).toBeUndefined()

  await panel.input({ key: 'import', text: code })
  expect(await panel.find({ type: 'Text', text: /will replace this project/ })).toBeDefined()
  await panel.press({ key: 'import-confirm' })
  expect(await panel.find({ type: 'Text', text: /Imported/ })).toBeDefined()
  const after = (await $.command.run({ command: 'village', args: 'stats' } as never)).text ?? ''
  expect(after.split('\n')[2]).toBe(before.split('\n')[2])
  // Importing is not work: the device's lifetime count stays as it was.
  expect(after.split('\n')[3]).toBe(before.split('\n')[3])

  await panel.press({ key: 'import-undo' })
  expect(await panel.find({ type: 'Text', text: /undone/ })).toBeDefined()
  expect(await panel.find({ key: 'import-undo' })).toBeUndefined()
  expect((await $.command.run({ command: 'village', args: 'stats' } as never)).text).toMatch(/Edits 0/)
  await panel.unmount()
})

test('a backup holds every village on the device; mobile shows the code to copy by hand', async ($, on) => {
  mock.clock(on, { now: 0 })
  mock.store(on, {
    'village:/work/other': JSON.parse(JSON.stringify(createVillage(5, 0))),
  })
  mock.env(on, { LANG: 'en_US.UTF-8' })
  on('session.root', () => ({ value: '/work/phone' }))
  on('command.register', () => ({ value: { command: 'village' } }))
  on('session.start', (_$, e) => e)
  on('ui.copy', () => ({ value: { isCopied: false, reason: 'no-clipboard' } }))

  await $.session.start({ cwd: '/work/phone', surface: 'mobile', isInteractive: true })
  const panel = await $.ui.mount({ plugin: 'workvillage', surface: 'mobile', ...SETTINGS_PANE })
  // No field to paste into on mobile, so no import there.
  expect(await panel.find({ key: 'import' })).toBeUndefined()
  await panel.press({ key: 'export-backup' })
  expect(await panel.find({ type: 'Text', text: /Copy the export code/ })).toBeDefined()
  const code = JSON.stringify(await panel.find({ type: 'Code' }))
  const shown = /"source":"([^"]+)"/.exec(code)?.[1] ?? ''
  const read = decodeArchive(shown)
  expect('archive' in read && read.archive.kind === 'backup' && Object.keys(read.archive.villages).sort()).toEqual([
    'village:/work/other',
    'village:/work/phone',
  ])
  await panel.unmount()
})

test('/village stats counts the work of every project on the device', async ($, on) => {
  mock.clock(on, { now: 0 })
  mock.store(on, {
    profile: {
      version: 1,
      lifetime: { edits: 100, reads: 0, tests: 0, commits: 7, tasks: 0, turns: 0, actions: 107, thoughts: 0 },
      villages: { 'village:/work/old': { stage: 'hamlet', villagers: 3, built: 2, updatedAt: 0 } },
      createdAt: 0,
    },
  })
  mock.env(on, { LANG: 'en_US.UTF-8' })
  on('session.root', () => ({ value: '/work/new' }))
  on('command.register', () => ({ value: { command: 'village' } }))
  on('session.start', (_$, e) => e)
  on('tool.call', () => ({ result: { filePath: '/x', oldString: '', newString: '' } as never }))

  await $.session.start({ cwd: '/work/new', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Edit', file_path: '/x', old_string: 'a', new_string: 'b' } as never)
  const text = (await $.command.run({ command: 'village', args: 'stats' } as never)).text
  expect(text).toMatch(/All projects on this device \(2 villages\): Edits 101 .* Commits 7/)
})

test('work that finds a new style says so', async ($, on) => {
  mock.clock(on, { now: 0 })
  mock.store(on, {
    profile: {
      version: 1,
      lifetime: { edits: 0, reads: 0, tests: 0, commits: 9, tasks: 0, turns: 0, actions: 9, thoughts: 0 },
      villages: {},
      createdAt: 0,
    },
  })
  mock.env(on, { LANG: 'en_US.UTF-8' })
  on('session.root', () => ({ value: '/work/styles' }))
  on('command.register', () => ({ value: { command: 'village' } }))
  on('session.start', (_$, e) => e)
  const toasts: string[] = []
  on('ui.toast', (_$, e) => {
    toasts.push(String(e.text))
    return { value: undefined }
  })
  on('tool.call', () => ({ result: { stdout: '', stderr: '', interrupted: false } as never }))

  await $.session.start({ cwd: '/work/styles', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'git commit -m "work"' } as never)
  const stats = (await $.command.run({ command: 'village', args: 'stats' } as never)).text ?? ''
  expect(toasts.some(text => /new style, Lanterns/.test(text))).toBe(true)
  // Found styles are named; the rest are only counted, never how to find them.
  expect(stats).toMatch(/Styles found 1\/8: Lanterns · 7 still to find\./)
  expect(stats).not.toMatch(/Slate/)
})

test('a failed test run lets a bug loose, caught for knowledge once the tests pass; a subagent sends a scout', async ($, on) => {
  mock.clock(on, { now: 0 })
  mock.store(on)
  mock.env(on, { LANG: 'en_US.UTF-8' })
  on('session.root', () => ({ value: '/work/events' }))
  on('command.register', () => ({ value: { command: 'village' } }))
  on('session.start', (_$, e) => e)
  on('ui.toast', () => ({ value: undefined }))
  const copied: string[] = []
  on('ui.copy', (_$, e) => {
    copied.push(e.text)
    return { value: { isCopied: true } }
  })
  let failing = true
  on('tool.call', (_$, e) => {
    if (String(e.tool) === 'Bash' && failing) return { isError: true, text: '1 failed', result: { stdout: '', stderr: '1 failed', interrupted: false } } as never
    return { result: { stdout: '', stderr: '', interrupted: false } as never }
  })
  const knowledge = async () => {
    const panel = await $.ui.mount({ plugin: 'workvillage', surface: 'terminal', ...SETTINGS_PANE })
    await panel.press({ key: 'export-village' })
    await panel.unmount()
    const read = decodeArchive(copied.at(-1)!)
    return 'archive' in read && read.archive.kind === 'village' ? read.archive.village.resources : undefined
  }

  await $.session.start({ cwd: '/work/events', surface: 'terminal', isInteractive: true })
  await $.tool.call({ tool: 'Bash', command: 'npm test' } as never)
  const before = await knowledge()
  // The failure itself costs nothing.
  expect(before).toEqual({ wood: 0, stone: 0, food: 0, knowledge: 0 })
  failing = false
  await $.tool.call({ tool: 'Bash', command: 'npm test' } as never)
  expect((await knowledge())?.knowledge).toBe(2)

  const timber = (await knowledge())!.wood
  await $.tool.call({ tool: 'Agent', prompt: 'look around', description: 'explore' } as never)
  expect((await knowledge())?.wood).toBe(timber + 2)
})

test('the arrows step along the village, and the Center button stays put', async ($, on) => {
  mock.clock(on, { now: 0 })
  mock.store(on)
  mock.env(on, { LANG: 'en_US.UTF-8' })
  on('session.root', () => ({ value: '/work/pan' }))
  on('command.register', () => ({ value: { command: 'village' } }))
  on('session.start', (_$, e) => e)

  await $.session.start({ cwd: '/work/pan', surface: 'terminal', isInteractive: true })
  const band = await $.ui.mount({ plugin: 'workvillage', surface: 'terminal', ...BAND })
  const picture = async () => JSON.stringify(await band.find({ type: 'Raster', key: 'village' }))
  const buttons = async () => (await band.findAll({ type: 'Button' })).map(b => JSON.stringify(b).match(/"key":"([^"]+)"/)?.[1])
  const layout = await buttons()
  expect(layout).toEqual(expect.arrayContaining(['pan-left', 'pan-home', 'pan-right']))
  // Drawn quietly: no frame, dim at rest.
  for (const key of ['pan-left', 'pan-home', 'pan-right']) {
    const button = JSON.stringify(await band.find({ type: 'Button', key }))
    expect(button).toMatch(/"plain":true/)
    expect(button).toMatch(/"dimColor":true/)
  }
  const centred = await picture()
  await band.press({ key: 'pan-left' })
  const left = await picture()
  expect(left).not.toBe(centred)
  // The buttons stay where they are, whichever view is shown.
  expect(await buttons()).toEqual(layout)
  // Left, then right, is back at the camp.
  await band.press({ key: 'pan-right' })
  expect(await picture()).toBe(centred)
  await band.press({ key: 'pan-left' })
  await band.press({ key: 'pan-home' })
  expect(await picture()).toBe(centred)
  expect(await buttons()).toEqual(layout)
  await band.unmount()
})

test('on the desktop the view buttons are text Clients that hold the scene still under the pointer', async ($, on) => {
  const clock = mock.clock(on, { now: 0 })
  mock.store(on)
  mock.env(on, { LANG: 'zh_TW.UTF-8' })
  on('session.root', () => ({ value: '/work/view' }))
  on('command.register', () => ({ value: { command: 'village' } }))
  on('session.start', (_$, e) => e)
  let frames = 0
  on('state.set', (_$, e, next) => {
    if ((e as { key?: string }).key === 'frame') frames++
    return next(e)
  })

  await $.session.start({ cwd: '/work/view', surface: 'desktop', isInteractive: true })
  // A narrow band, so even a new village is wider than one view.
  const band = await $.ui.mount({ plugin: 'workvillage', surface: 'desktop', ...BAND, props: { ...BAND.props, bodyColumns: 12 } })
  for (const [key, label] of [['pan-left', '向左'], ['pan-home', '置中'], ['pan-right', '向右']] as const) {
    const button = JSON.stringify(await band.find({ key }))
    expect(button).toMatch(/view-button/)
    expect(button).toContain(label)
  }
  await clock.advance(2000)
  expect(frames).toBeGreaterThan(0)

  // The scene holds still while the pointer rests on a view button.
  await band.pointer({ type: 'enter', x: 1, y: 0, in: 'pan-right' })
  const before = frames
  await clock.advance(2000)
  expect(frames).toBe(before)

  // A press moves the view one step, and left then right comes back.
  const picture = async () => JSON.stringify(await band.find({ type: 'Svg' }))
  await band.post({ type: 'press' }, { in: 'pan-home' })
  const centred = await picture()
  await band.post({ type: 'press' }, { in: 'pan-left' })
  expect(await picture()).not.toBe(centred)
  await band.post({ type: 'press' }, { in: 'pan-right' })
  expect(await picture()).toBe(centred)

  await band.pointer({ type: 'leave', x: 1, y: 0, in: 'pan-right' })
  await clock.advance(2000)
  expect(frames).toBeGreaterThan(before)
  await band.unmount()
})
