# 올해 리캡

[English](README.en.md)

한 해 동안 AI와 며칠을 함께했고 얼마나 이야기했는지, 어떤 말을 많이 했는지를 한 장에 한 주제씩 보여 주는 연말 리캡 스킬이에요. 넘겨 보는 화면, 전체 영상, 장마다 되풀이되는 영상, 스틸컷이 나와요.

![표지와 카드 세 장이 움직이는 영상](docs/hero.webp)

영상과 그림 속 말과 숫자는 모두 지어낸 예시예요.

버튼을 누르면 이 말이 적힌 클로드 새 대화가 열려요. 설치 없이 보내기만 누르면 돼요.

```text
올해 리캡 만들어줘.
https://github.com/HyeonWooLee/year-recap
이 레포를 git clone --depth 1 로 받아서
skills/year-recap 폴더의 SKILL.md와
references/places.md를 읽고 그대로 따라 해줘.
```

<p align="center"><a href="https://claude.ai/new?q=%EC%98%AC%ED%95%B4%20%EB%A6%AC%EC%BA%A1%20%EB%A7%8C%EB%93%A4%EC%96%B4%EC%A4%98.%0Ahttps%3A%2F%2Fgithub.com%2FHyeonWooLee%2Fyear-recap%0A%EC%9D%B4%20%EB%A0%88%ED%8F%AC%EB%A5%BC%20git%20clone%20--depth%201%20%EB%A1%9C%20%EB%B0%9B%EC%95%84%EC%84%9C%0Askills%2Fyear-recap%20%ED%8F%B4%EB%8D%94%EC%9D%98%20SKILL.md%EC%99%80%0Areferences%2Fplaces.md%EB%A5%BC%20%EC%9D%BD%EA%B3%A0%20%EA%B7%B8%EB%8C%80%EB%A1%9C%20%EB%94%B0%EB%9D%BC%20%ED%95%B4%EC%A4%98."><img src="docs/start-ko.png" height="64" alt="클로드에서 바로 만들기"></a></p>

클로드 채팅에서 나눈 대화로 만들고, 무료 요금제면 대화 파일을 받아 올리는 법을 먼저 알려 줘요. 클로드 코드나 코덱스 대화까지 세려면 아래 [설치하기](#설치하기)를 따라 주세요.

## 이런 게 나와요

**이어지는 영상.** 카드가 녹아서 다음 카드로 넘어가요. 아래는 두 배로 빠르게 돌린 것이에요. [원래 속도 영상 내려받기](docs/recap.mp4?raw=true)

<p align="center"><img src="docs/flow.webp" width="320" alt="표지부터 마지막 카드까지 차례로 넘어가는 영상"></p>

**스틸컷.** 카드마다 한 장씩 저장돼요.

![예시 스틸컷 열한 장](preview.jpg)

**색 여섯 가지.** 노을, 연하게, 새벽, 이끼, 파랑, 선명하게가 있어요.

![여섯 가지 색의 표지](docs/themes.jpg)

**여러 언어.** 한국어, 영어, 일본어, 중국어(간체, 번체), 스페인어, 프랑스어, 독일어, 포르투갈어로 나와요. 말한 언어에 맞춰 카드와 버튼, 날짜와 숫자가 바뀌어요. 이탈리아어나 베트남어 같은 언어는 만들 때 옮겨서 넣어요. 아랍어, 히브리어, 힌디어, 태국어 글자는 아직 못 그려요.

![여덟 언어로 만든 '많이 한 말' 카드](docs/languages.jpg)

## 설치하기

**클로드 채팅만 쓴다면** (claude.ai, 데스크톱 앱)

1. [year-recap.zip](https://github.com/HyeonWooLee/year-recap/raw/main/year-recap.zip)을 받아요. 풀지 않아도 돼요.
2. 클로드에서 **설정**에 들어가 코드 실행과 파일 만들기가 켜져 있는지 봐요.
3. 옆 메뉴의 **플러그인**이나 **사용자 지정**에서 **추가**를 눌러 zip을 올려요. 메뉴 이름이 다르면 [도움말](https://support.claude.com/en/articles/12512180-use-skills-in-claude)을 봐 주세요.
4. **설정 > 개인정보 보호 > 데이터 내보내기**를 눌러 두면 메일로 대화 파일이 와요. 휴대폰 앱에서는 안 돼요.
5. 받은 파일을 풀지 말고 새 대화에 올리고 "올해 리캡 만들어줘"라고 말해요. 유료 요금제면 4번을 건너뛰고 바로 말해도 되지만, 찾은 대화만 세어요.

**클로드 코드**

```
/plugin marketplace add HyeonWooLee/year-recap
/plugin install year-recap@year-recap
```

**코덱스**

```
codex plugin marketplace add HyeonWooLee/year-recap
codex plugin add year-recap@year-recap
```

## 쓰기

"올해 리캡 만들어줘"라고 말하면 돼요. 처음에 한 번만 짧게 묻고, 나머지는 알아서 끝까지 만들어요. 빼고 싶은 주제가 있으면 그때 적어 주세요. 색은 처음 만들 때 랜덤으로 뽑히고, 완성된 화면에서 바꿀 수 있어요.

기록은 알아서 찾아요. 어디서 돌리느냐에 따라 닿는 것이 달라요.

| 돌리는 곳 | 알아서 찾는 것 | 채팅과 코드를 함께 넣으려면 |
|---|---|---|
| 클로드 코드, 코덱스 | 이 컴퓨터에 남은 클로드 코드와 코덱스 대화 | 내보낸 채팅 파일을 다운로드 폴더에 두면 함께 세요 |
| 클로드 채팅 | 지난 대화 찾기로 닿는 채팅(유료 요금제) | 클로드 코드나 코덱스에서 돌려 주세요 |

- 쓴 토큰은 클로드 코드와 코덱스 기록에만 있어요. 클로드 채팅만 쓰면 그 장은 빠져요.
- ChatGPT 대화는 아직 읽지 못해요.
- 계정이 여러 개면 한 계정에서 먼저 만들고 이어서 합칠 수 있어요.

## 필요한 것

Node 18 이상이면 화면이 만들어져요. 스틸컷 파일은 `@napi-rs/canvas`가, 영상은 `ffmpeg`까지 더 필요해요.

## 내 기록은 어디로 가나요

세는 일은 스킬이 도는 컴퓨터 안의 스크립트가 해요. 스크립트는 기록을 다른 서버로 보내지 않아요. 카드에 올릴 말을 고르려고 클로드나 코덱스가 기록의 일부를 읽어요. 건강, 돈, 가족 이야기와 다른 사람 이름은 빼도록 했지만 다 거르지는 못하니, 올리기 전에 한 번 살펴봐 주세요.

## 라이선스

코드는 [MIT](LICENSE)예요. 함께 든 글꼴 Gasoek One, Gothic A1, Dela Gothic One, Noto Sans JP, SC, TC는 SIL Open Font License 1.1이고, 라이선스 글은 `skills/year-recap/assets/fonts`에 있어요.
