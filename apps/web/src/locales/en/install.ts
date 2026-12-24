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
  desktop: {
    title: 'Install Jotly on your computer',
    hint: 'It opens in its own window, like any app',
    browser: 'Open this page in <b>Edge</b> or <b>Chrome</b>',
    icon: 'Click the <b>install icon</b> at the end of the address bar',
    confirm: 'Click <b>Install</b>',
    missing: "Can't see the install icon? Jotly may already be on this computer.",
  },
  inApp: {
    why: "This page is open inside another app, so Jotly can't be installed here and Google may block signing in.",
    menu: 'Tap the <b>menu</b> in the corner of the screen',
    open: 'Choose <b>Open in browser</b>',
    copy: 'Not there? <b>Copy the link</b> and paste it into Chrome or Safari',
  },
  shareTitle: 'Tell a friend about Jotly',
  shareHint: 'Send the download link for phones and computers',
  shareButton: 'Send link',
  get: { over: 'Install for', computer: 'your computer', storeOver: 'Get it from', storeSoon: 'Coming soon to' },
  page: {
    metaTitle: 'Get Jotly for your phone and computer',
    title: 'Get Jotly',
    lead: "A diary with one page a day. Open it in one tap, and write today's page even without a connection.",
    windows: 'On Windows, Jotly gets its own window and sits in the Start menu like any other app.',
    browser: 'Use it in the browser',
    here: 'You are using the installed Jotly app.',
    open: 'Open Jotly',
    done: 'Installed. Look for the Jotly icon on your home screen.',
    doneWindows: 'Installed. Open the Start menu and look for Jotly.',
    qr: 'Scan to install on your phone',
    qrAlt: 'QR code that opens the Jotly download page',
    copy: 'Copy link',
    copied: 'Copied',
    faq: {
      cost: { q: 'Does it cost anything?', a: 'No. You only need a Google account to sign in.' },
      store: {
        q: "Why isn't it on Google Play or the Microsoft Store?",
        a: 'Jotly is not in those stores yet. The app you install from this page is the official one, and it picks up new versions online.',
      },
      remove: {
        q: 'How do I remove it?',
        a: 'On a phone, hold the Jotly icon and choose remove. On Windows, right-click Jotly in the Start menu and choose uninstall. Your saved pages stay in your account.',
      },
    },
  },
  section: 'App',
  rowTitle: 'Install Jotly on your phone',
  rowHint: 'Open it from your home screen',
  rowButton: 'Install',
}

export default en
