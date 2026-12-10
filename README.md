# 비즈랩 BIZLAB (bizmap)

중소기업 경영컨설팅 **비즈랩(BIZLAB)** 의 홈페이지입니다.
인증·세무·재무·자금조달·지식재산·노무 등 10개 분야를 한 번에 진단하고, 무엇부터 할지 순서를 정해 주는 무료 기업진단을 소개합니다.

- 라이브: <https://bizmap-jade.vercel.app/>
- 구성: 순수 정적 사이트. 빌드 도구·프레임워크·외부 런타임 없이 `index.html` + `assets/` 만으로 동작합니다.
  (원본 Framer 페이지의 HTML 런타임을 그대로 쓰지 않고, 같은 내용·디자인을 정적 HTML/CSS/JS로 다시 구성했습니다.)

## 파일

| 경로 | 설명 |
| --- | --- |
| `index.html` | 메인 페이지 (히어로, 10개 분야, 30초 자가진단, 전문위원단, 진행 방식, 원칙, 진행 예시, FAQ, 신청 폼, 채용) |
| `privacy.html` | 개인정보처리방침 |
| `assets/styles.css` | 전체 스타일 (색·타이포·반응형) |
| `assets/app.js` | 자가진단·FAQ 아코디언·폼 검증·모바일 메뉴 |
| `assets/hero-city.jpg`, `assets/quote-desk.jpg`, `assets/principles-office.jpg` | 배경 사진 (로컬 보관) |
| `assets/icon.svg` | 파비콘 |
| `vercel.json` | 정적 배포 설정 (`framework: null`, `outputDirectory: "."`) |

## 주요 동작

- **30초 자가진단** — 문장 8개를 토글하면 분야별로 이유를 모아 정리합니다.
  정렬은 ①해당 문장 수가 많은 분야 → ②기본 분야 순서(01~10)입니다.
- **FAQ** — 항목별로 독립적으로 열고 닫힙니다. (첫 항목은 열린 상태로 시작)
- **폼** — 필수 항목·연락처·이메일 형식·개인정보 동의를 브라우저에서 검증합니다.
  서버가 없는 정적 사이트라, 검증을 통과하면 입력 내용을 정리해 **메일 앱으로 보낼 수 있는 링크**와 **전화 상담 링크**를 보여 줍니다.
  실제 접수 API를 붙이려면 `<form data-mailform data-endpoint="https://…">` 처럼 `data-endpoint`만 채우면 그 주소로 `POST`(FormData) 합니다.
- 접근성: 키보드 포커스 표시, `aria-expanded`/`aria-pressed`, `prefers-reduced-motion` 대응.

## 실행

빌드 과정이 없습니다.

- 로컬: 저장소 루트에서 `python3 -m http.server 8080` 등으로 열면 됩니다. (`index.html` 직접 열기 가능)
- Vercel: 이 저장소를 Import하고 Framework Preset을 `Other`로 두면 됩니다. `vercel.json`에 `framework: null`, `buildCommand: null`, `outputDirectory: "."`가 지정되어 있습니다.

## 수정할 때

- 색·글꼴·여백은 `assets/styles.css` 맨 위 `:root` 변수에서 바꿉니다.
  (배경 `#f7f3e8` · 베이지 `#efe8d6` · 진한 초록 `#0f3d2e` · 골드 `#c9a24b`)
- 자가진단 문장과 분야 매핑은 `assets/app.js`의 `STATEMENTS` 배열에서 바꿉니다.
- 문의처·사업자 정보는 `index.html`, `privacy.html`의 푸터에 함께 들어 있습니다.

## 안내

- 폼은 정적 사이트라 별도 저장소가 없습니다. 접수 내역을 서버에 쌓아야 하면 위 `data-endpoint`에 폼 서비스(예: Formspree, Google Apps Script, 자체 API)를 연결해 주세요.
- `privacy.html`의 `[시행일 입력]`, `[성명·직책 입력]`, `[운영 방식 확정 후 기재]` 표시는 운영 정보가 확정되면 채워야 합니다.
- 전문위원 사진은 본인 확인 전이라 기본 프로필 아이콘으로 표시됩니다.
