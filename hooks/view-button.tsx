// A button above the village, drawn as a Client on the desktop like the
// Settings button: it tells the hooks module when the pointer rests on it,
// so the scene holds still under it rather than redrawing it every frame.

import type { ClientModule } from 'claude-code'

type Props = { label: string }

const ViewButton: ClientModule<Props, true> = (props, surface) => {
  if (surface.state === undefined) {
    surface.onPointer(event => {
      if (event.type === 'enter') surface.post({ type: 'hover', on: true })
      else if (event.type === 'leave') surface.post({ type: 'hover', on: false })
    })
    surface.setState(true)
  }
  const { Button } = surface.elements
  // A press is posted once, from the button alone, so one click moves the view one step.
  // Quiet beside Settings: no frame, and dim until the pointer or the focus is on it.
  return <Button key="press" label={props.label} plain dimColor onPress={() => surface.post({ type: 'press' })} />
}

export default ViewButton
