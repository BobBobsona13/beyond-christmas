# Beyond Christmas

A light Christmas style for phpBB 3.3: red and green felt, snow on the category bars, a garland of
little lights, Santa peeking over the welcome card, and a window with a lit tree, a countdown and
presents. It is a standalone style, so it needs no extension and no parent style.

![Front page](preview/1-front-page.jpg)

![On a phone](preview/2-phone.jpg)

## Santa

Santa bobs over the card, blinks now and then, and every 8 seconds lets go of the card with one
hand and waves. Open [preview/santa-wave.html](preview/santa-wave.html) in a browser to watch him.
Waving, blinking and snow all stay still for visitors whose device asks for less motion.

![Santa waving and blinking](preview/7-santa-wave-frames.jpg)

## Install

1. Download `dist/beyond-christmas-phpbb-style-1.1.b4.zip` and unzip it, or take the
   `styles/beyondchristmas` folder from this repository.
2. Upload the `beyondchristmas` folder to your forum's `styles/` directory.
3. In the ACP go to Customise, Styles, Install Styles, and install Beyond Christmas.
4. Make it the default style, then purge the cache.

Upgrading: upload the new folder over the old one and purge the cache.

## Good to know

- The welcome card and window show on the forum list only.
- The three presents open the latest posts that the visitor can see. They need JavaScript; without
  it they open Active topics.
- A red bauble beside a forum means unread posts, a silver one means nothing new.
- Visitors can switch snow off with the snowflake button in the menu, and it is remembered.
- The countdown uses the visitor's own clock and shows a greeting from 25 December to 1 January.
- The welcome texts are in `template/christmas_lang.html`, in English, German, French, Spanish,
  Italian, Dutch, Portuguese and Polish.

## Compatibility

phpBB 3.3 (tested on 3.3.20 with SQLite). Not yet tested on MySQL, Firefox, Safari or real phones.

## Licence and credits

Made by Beyondchat Team. GPL-2.0, see [LICENSE](LICENSE). Illustrations, fonts and other
third-party work are listed in `styles/beyondchristmas/THIRD-PARTY-NOTICES.txt`.
See `styles/beyondchristmas/CHANGELOG.md` for the version history.
