# Privacy

Fridge has no server of its own and sends nothing to its author.

- **Your boards** are kept in the plugin's own store on your computer, not encrypted, with earlier versions of the cards and
  the values they have had.
- **Any chat can read them** with `fridge_read`. What it reads goes to the model provider of that chat. The keys of
  OpenAI, GitHub, Slack, AWS and Google are recognised and refused when a card is written. Passwords and other keys are not: do
  not put them on a card.
- **A free card** is a web page a chat wrote. It runs without access to your files, accounts or the rest of the app, and
  without internet until you press **Allow** for the sites it names. From then on those sites can receive what the card shows.
- **Code that updates a card** runs in Node.js with its permission system on, only after you read and allow it. It reads only
  the files you allowed. The plugin makes its web requests and runs its commands, only those on the list; an allowed command
  has your own permissions. Node's permissions are a strong fence, not a guarantee: read the code first.
- **Keys** are kept in your system's keyring and sent only to the site they are for. If a site you allowed redirects a request, the app follows it.
- **With the Bots plugin**, your boards are shown in its page. They stay in this plugin's store: Bots reads and changes them
  there while both are on, and never gets your keys. Bots tells Fridge only whether it is on and which chats are a bot's.

## Pictures on cards

A picture card keeps a smaller copy of the picture in the plugin's data folder on this computer. It is not sent anywhere. The copy is removed some time after its card is gone. The clipboard is read only when you choose to paste a picture.
