import type { Shape } from '../shape'
import type vi from '../vi/install'

// Bản dịch tiếng Anh, nhóm "install": phải có đủ khóa của bản tiếng Việt.
const en: Shape<typeof vi> = {
  title: 'Put Jotly on your home screen',
  inviteBody: 'Open it in one tap, and write even without a connection.',
  install: 'Install Jotly',
  later: 'Later',
  gotIt: 'Got it',
  ios: {
    share: "Tap Safari's <b>Share</b> button",
    add: 'Choose <b>Add to Home Screen</b>',
    confirm: 'Tap <b>Add</b>',
  },
  android: {
    menu: "Open your browser's <b>menu</b>",
    add: 'Choose <b>Install app</b> or <b>Add to Home screen</b>',
    confirm: 'Tap <b>Install</b> or <b>Add</b>',
  },
  section: 'App',
  rowTitle: 'Install Jotly on your phone',
  rowHint: 'Open it from your home screen',
  rowButton: 'Install',
}

export default en
