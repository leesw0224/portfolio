# 이수원 포트폴리오 웹사이트 (Web Core & Front-end)

외부 프레임워크나 라이브러리 없이 순수 **HTML5, CSS3, Vanilla JavaScript(ES6+)**만을 사용하여 제작한 반응형 개인 포트폴리오 웹사이트입니다.

## 🔗 배포 URL
* **GitHub Pages:** https://leesw0224.github.io/portfolio/

## 📁 프로젝트 폴더 구조
```text
portfolio/
├── index.html          # 시맨틱 마크업 기반 메인 HTML 문서
├── styles.css          # 모바일 퍼스트 반응형 및 다크 모드 CSS
├── app.js              # 상태 기반 UI 렌더링, 이벤트 위임, GitHub API 연동 스크립트
├── README.md           # 프로젝트 소개 및 아키텍처 설계 문서
└── images/
    └── profile.jpg     # 프로필 이미지
```

## 📱 모바일 퍼스트(Mobile First) 설계 이유
1. **적응 우선(Progressive Enhancement) 설계:** 화면이 좁은 모바일 레이아웃을 기본값으로 먼저 잡은 뒤, `768px`(태블릿)과 `1024px`(데스크톱) 브레이크포인트(`@media (min-width: ...)`)에서 필요한 요소와 레이아웃만 점진적으로 확장하도록 구성했습니다.
2. **모바일 환경 성능 최적화:** 초기 로딩 시 모바일 기기에서 불필요한 데스크톱용 스타일 재정의를 줄이고, 기본 스타일과 DOM 구조를 간결하게 유지해 체감 로딩 속도와 렌더링 효율을 높였습니다.
3. **진입점 단순화 및 일관성 확보:** 단일 진입점(`index.html`)과 중앙 상태(`appState`)를 기준으로 작은 화면에서도 핵심 정보·내비게이션(햄버거 메뉴)·문의 폼에 빠르게 접근할 수 있도록 사용자 흐름을 단순화했습니다.

## ✨ 주요 구현 및 보너스 기능
- **GitHub API 언어별 프로젝트 필터링:** `Array.prototype.filter()`와 이벤트 위임으로 `ALL` / `HTML` / `JavaScript` / `Python` 저장소를 실시간 필터링합니다.
- **Hero 섹션 타이핑 효과:** `app.js`의 `startTypingEffect()`로 문구를 한 글자씩 출력·전환하며, CSS 커서 애니메이션과 `prefers-reduced-motion` 접근성을 지원합니다.
- **Formspree 기반 문의 폼 전송:** 유효성 검사 통과 후 `fetch()` `POST` 요청으로 실제 이메일을 전송합니다. (`app.js` 상단의 `FORMSPREE_ENDPOINT`에 본인 Formspree Form ID를 입력해 활성화)
- **시스템 다크 모드 자동 감지:** CSS `@media (prefers-color-scheme: dark)`와 JS `window.matchMedia('(prefers-color-scheme: dark)')`를 통해 OS 설정을 감지하고, 수동 토글 시 `[data-theme="dark"]`·클래스(`.dark`, `.dark-mode`) 전환과 `localStorage` 저장을 함께 처리합니다.
- **인터랙션 임계값 기준:** 헤더 배경 전환 `60px`, 맨 위로 버튼 표시 `300px`, 스크롤 등장 애니메이션(`IntersectionObserver`) 임계값 `0.2`.
