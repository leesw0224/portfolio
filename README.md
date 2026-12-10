# 이수원 포트폴리오 웹사이트 (Web Core & Front-end)

외부 프레임워크나 라이브러리 없이 순수 **HTML5, CSS3, Vanilla JavaScript(ES6+)**만을 사용하여 제작한 반응형 개인 포트폴리오 웹사이트입니다.

## 🔗 배포 URL
* **GitHub Pages:** https://leesw0224.github.io/portfolio/

## 🛠️ 사용 기술
* **HTML5:** 시맨틱 태그(`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`) 및 웹 접근성(`alt`, `label-for`) 준수
* **CSS3:** 모바일 퍼스트 반응형 레이아웃(`768px`, `1024px`), CSS 변수(`:root`, `[data-theme="dark"]`), Flexbox & CSS Grid
* **JavaScript (ES6+):** DOM 조작, 이벤트 제어 및 상태 기반 렌더링, `localStorage` 테마 저장, `IntersectionObserver` 스크롤 애니메이션, `fetch` + `async/await` 기반 GitHub API 비동기 연동

## ⚙️ 주요 기능 및 설정 기준
* **네비게이션 스타일 전환:** 스크롤 `60px` 이상 시 상단 헤더 배경색 및 블러 효과 적용
* **맨 위로 이동 버튼:** 스크롤 `300px` 이상 시 우측 하단 버튼 노출 및 부드러운 최상단 이동
* **스크롤 등장 애니메이션:** `IntersectionObserver` 임계값(`threshold`) `0.2` 설정
* **다크 모드:** 토글 버튼 전환 및 `localStorage`를 통한 테마 상태 영구 유지
* **GitHub API 연동:** `leesw0224` 계정의 저장소 목록 동적 렌더링 및 로딩/성공/에러(재시도)/빈 상태 UI 처리
* **Contact 폼 유효성 검사:** 이름·메시지 필수 입력 및 이메일 정규식 검증