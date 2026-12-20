# Beyond Christmas

A light Christmas style for phpBB 3.3: red and green felt, snow on the category bars, a garland
of little lights, Santa peeking over the welcome card, and a window with a lit tree, a countdown
and presents. Standalone, so it doesn't need prosilver, another style or an extension.

**Install**

1. Upload the `styles/beyondchristmas` folder to your forum's `styles/` directory.
2. ACP → Customise → Styles → Install Styles → Beyond Christmas.
3. Make it the default style (and override user styles if you want everyone to see it).
4. Purge the cache.

**Good to know**

- The welcome card and window show on the forum list only.
- The three presents open the latest posts that the visitor can see on the forum list.
  Point at one to read the topic title. They need JavaScript; without it they open Active topics.
- Forum icons: a red bauble means unread posts, a silver one means nothing new.
- Snow: visitors can switch it off with the snowflake button in the menu, and it is
  remembered. It starts off for people who ask their system for less motion or to save data.
- Countdown: uses the visitor's own clock. It shows a greeting from 25 December to 1 January.
- The welcome texts are in `template/christmas_lang.html`, in English, German, French, Spanish,
  Italian, Dutch, Portuguese and Polish. Edit them there.
- The board's name and description come from your ACP settings.

Version 1.1.b4, for phpBB 3.3 (tested on 3.3.20 with SQLite). Made by Beyondchat Team.
GPL-2.0, see LICENSE.txt. Third-party work: THIRD-PARTY-NOTICES.txt.
