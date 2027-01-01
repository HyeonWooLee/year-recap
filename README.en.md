# Year Recap

[한국어](README.md)

A year-end recap skill that shows how many days you spent with AI, how long you talked, and what you said the most, one topic per page. You get a page to flip through, a full video, a looping video for each page, and still images.

![The same card in eight languages](docs/languages.jpg)

All words and numbers in the pictures are made up.

The button opens a new Claude chat with this request already written. Nothing to install, just press send.

```text
Make my year recap.
https://github.com/HyeonWooLee/year-recap
Get this repo with git clone --depth 1, then read
SKILL.md and references/places.md in its
skills/year-recap folder and follow them.
```

<p align="center"><a href="https://claude.ai/new?q=Make%20my%20year%20recap.%0Ahttps%3A%2F%2Fgithub.com%2FHyeonWooLee%2Fyear-recap%0AGet%20this%20repo%20with%20git%20clone%20--depth%201%2C%20then%20read%0ASKILL.md%20and%20references%2Fplaces.md%20in%20its%0Askills%2Fyear-recap%20folder%20and%20follow%20them."><img src="docs/start-en.png" height="64" alt="Make mine in Claude"></a></p>

It uses your Claude chats, and on the free plan it first shows you how to export and upload them. To count Claude Code or Codex conversations too, see [Install](#install).

## Languages

Cards, buttons, dates, and numbers follow the language you speak: English, Korean, Japanese, Chinese (Simplified and Traditional), Spanish, French, German, and Portuguese. For others, such as Italian or Vietnamese, the skill translates the text while it builds. Arabic, Hebrew, Hindi, and Thai letters can't be drawn yet.

## Install

**Claude chat only** (claude.ai or the desktop app)

1. Download [year-recap.zip](https://github.com/HyeonWooLee/year-recap/raw/main/year-recap.zip). No need to unzip it.
2. In Claude, open **Settings** and check that code execution and file creation is on.
3. Add the zip where you manage skills. Menu names change, so see the [help page](https://support.claude.com/en/articles/12512180-use-skills-in-claude) if you can't find it.
4. Export your data from the privacy settings. The file arrives by email. This doesn't work in the phone app.
5. Upload the file, still zipped, to a new chat and say "Make my 2026 recap". On a paid plan you can skip step 4, but only the chats Claude finds are counted.

**Claude Code**

```
/plugin marketplace add HyeonWooLee/year-recap
/plugin install year-recap@year-recap
```

**Codex**

```
codex plugin marketplace add HyeonWooLee/year-recap
codex plugin add year-recap@year-recap
```

## Use

Say "Make my 2026 recap". It asks one short question at the start, then finishes on its own. If there is a topic you want left out, say so then. The color is picked at random, and you can change it on the finished page.

- In Claude Code and Codex it finds the conversations on your computer. Put an exported chat file in your Downloads folder to count chats too.
- Token counts exist only in Claude Code and Codex records, so that page is left out if you use Claude chat only.
- ChatGPT conversations can't be read yet.

## What it needs

Node 18 or later makes the page. Still image files also need `@napi-rs/canvas`, and videos need `ffmpeg` as well.

## Where your records go

Counting is done by scripts on the computer the skill runs on, and the scripts send nothing to other servers. Claude or Codex reads part of your records to choose the words for the cards. The skill tries to leave out health, money, family, and other people's names, but it can't catch everything, so look the cards over before you post them.

## License

The code is [MIT](LICENSE). The bundled fonts, Gasoek One, Gothic A1, Dela Gothic One, and Noto Sans JP, SC, and TC, are under the SIL Open Font License 1.1. License texts are in `skills/year-recap/assets/fonts`.
