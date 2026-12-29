# 올해 리캡

한 해 동안 클로드에게 한 말을 세어, 한 장에 한 주제씩 순위로 보여 주는 연말 리캡 스킬이에요. 넘겨 보는 화면, 전체 영상, 장마다 되풀이되는 영상, 스틸컷이 나와요.

![표지와 카드 세 장이 움직이는 영상](docs/hero.webp)

영상과 그림 속 말과 숫자는 모두 지어낸 예시예요.

## 이런 게 나와요

**이어지는 영상.** 카드가 녹아서 다음 카드로 넘어가요. 아래는 두 배로 빠르게 돌린 것이에요. [원래 속도 영상 내려받기](docs/recap.mp4?raw=true)

<p align="center"><img src="docs/flow.webp" width="320" alt="표지부터 마지막 카드까지 차례로 넘어가는 영상"></p>

**스틸컷.** 카드마다 한 장씩 저장돼요.

![예시 스틸컷 여덟 장](preview.jpg)

**색 여섯 가지.** 노을, 연하게, 새벽, 이끼, 파랑, 선명하게가 있어요.

![여섯 가지 색의 표지](docs/themes.jpg)

## 설치하기

**클로드 코드**

```
/plugin marketplace add HyeonWooLee/year-recap
/plugin install year-recap@year-recap
```

**claude.ai**: [year-recap.zip](https://github.com/HyeonWooLee/year-recap/raw/main/year-recap.zip)을 받아 스킬로 올려요. 올리는 자리는 [도움말](https://support.claude.com/en/articles/12512180-use-skills-in-claude)에 있어요.

## 쓰기

"올해 리캡 만들어줘"라고 말하면 돼요. 처음에 한 번만 짧게 묻고, 나머지는 알아서 끝까지 만들어요. 빼고 싶은 주제가 있으면 그때 적어 주세요. 색은 처음 만들 때 랜덤으로 뽑히고, 완성된 화면에서 바꿀 수 있어요.

- 클로드 코드에서는 내 컴퓨터의 `~/.claude/history.jsonl`을 읽어요.
- claude.ai 대화는 설정에서 데이터를 내보낸 뒤 `conversations.json`을 올려 주세요.
- 계정이 여러 개면 한 계정에서 먼저 만들고 이어서 합칠 수 있어요.

## 필요한 것

Node 18 이상이면 화면이 만들어져요. 스틸컷 파일은 `@napi-rs/canvas`가, 영상은 `ffmpeg`까지 더 필요해요.

## 내 기록은 어디로 가나요

세는 일은 스킬이 도는 컴퓨터 안의 스크립트가 해요. 스크립트는 기록을 다른 서버로 보내지 않아요. 카드에 올릴 말을 고르려고 클로드가 기록의 일부를 읽어요. 건강, 돈, 가족 이야기와 다른 사람 이름은 빼도록 했지만 다 거르지는 못하니, 올리기 전에 한 번 살펴봐 주세요.

## 라이선스

코드는 [MIT](LICENSE)예요. 함께 든 글꼴 Gasoek One과 Gothic A1은 SIL Open Font License 1.1이고, 라이선스 글은 `skills/year-recap/assets/fonts`에 있어요.
