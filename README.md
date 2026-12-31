# Vietnam phrasebook

Tap an English phrase and show it in big Vietnamese letters. The other person can answer by tapping yes or no, a price, a time or a direction. There is also a list of words on signs and menus, from Vietnamese to English.

It is a web app that installs on a phone and works with no connection. There is no account and no tracking, and nothing you type leaves the phone.

Address: https://thomasfyg.github.io/vietnam-phrasebook/

## The Vietnamese

The phrases were checked against published phrase lists and health translation cards, not by a native speaker. Words in brackets are the other region's word for the same thing. In an emergency, call or ask someone nearby to call: 115 ambulance (113 also takes medical calls since November 2026), 113 police, 114 fire, 112 search and rescue. The numbers were checked in December 2026. Vietnam plans to merge 115 into 113 during 2027, so check them again after that.

## The voice

The loudspeaker button uses the phone's own Vietnamese voice and shows only when the phone lists one. If it sounds like English, the Vietnamese voice has not been downloaded in the phone's text-to-speech settings.

## Files

- `phrases.js`: every phrase and word. `app.js`: the screens. `app.css`: the look.
- `sw.js`: keeps the files on the phone. After any change, raise `VERSION` in it.
- `fonts/`: Be Vietnam Pro, SIL Open Font License 1.1.
