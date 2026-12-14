/* =========================================
   0. 전역 상태(State) 및 설계 의도
   - appState 중앙 관리 이유: 여러 이벤트(다크모드, 메뉴 토글, API 통신, 언어 필터)가
     DOM을 직접 개별 수정하면 상태 불일치가 발생하므로, 단일 상태 객체(Single Source of Truth)에
     데이터를 모아두고 상태 변경 시 전용 render 함수만 호출하도록 설계함.
   ========================================= */
const GITHUB_USERNAME = 'leesw0224';
const SCROLL_HEADER_THRESHOLD = 60;
const SCROLL_TOP_THRESHOLD = 300;
const OBSERVER_THRESHOLD = 0.2;

const appState = {
  theme: localStorage.getItem('portfolio-theme') || 'light',
  isMenuOpen: false,
  repos: [],
  selectedLang: 'ALL', // 프로젝트 언어 필터 상태 ('ALL' | 'HTML' | 'JavaScript' | 'Python')
  fetchStatus: 'idle', // 'loading' | 'success' | 'error' | 'empty'
  errorMessage: '',
};

/* =========================================
   1. DOM 요소 선택
   ========================================= */
const header = document.querySelector('#header');
const navMenu = document.querySelector('#nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const hamburgerBtn = document.querySelector('#hamburger-btn');
const themeToggleBtn = document.querySelector('#theme-toggle');
const scrollTopBtn = document.querySelector('#scroll-top-btn');

const projectsFilter = document.querySelector('#projects-filter');
const projectsStatus = document.querySelector('#projects-status');
const projectsGrid = document.querySelector('#projects-grid');

const contactForm = document.querySelector('#contact-form');
const nameInput = document.querySelector('#user-name');
const emailInput = document.querySelector('#user-email');
const messageInput = document.querySelector('#user-message');
const formSuccessMsg = document.querySelector('#form-success');

const fadeElements = document.querySelectorAll('.fade-in');

/* =========================================
   2. 상태 -> 화면 렌더링 함수 (State-to-UI)
   ========================================= */

// [흐름 1] 테마 상태 변경 -> 화면 테마 & 아이콘 렌더링
// data-theme 어트리뷰트와 클래스(.dark / .dark-mode)를 함께 토글하여
// 루트 레벨 CSS 변수 전환과 클래스 기반 테마 적용 흐름을 모두 지원하기 위함.
const renderTheme = () => {
  const isDark = appState.theme === 'dark';
  document.documentElement.setAttribute('data-theme', appState.theme);
  document.documentElement.classList.toggle('dark', isDark);
  document.body.classList.toggle('dark-mode', isDark);
  localStorage.setItem('portfolio-theme', appState.theme);

  const icon = themeToggleBtn.querySelector('i');
  icon.className = isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  themeToggleBtn.setAttribute(
    'aria-label',
    isDark ? '라이트 모드로 전환' : '다크 모드로 전환'
  );
};

// [흐름 2] 모바일 메뉴 상태 변경 -> 네비게이션 토글 렌더링
const renderMobileMenu = () => {
  navMenu.classList.toggle('active', appState.isMenuOpen);
  hamburgerBtn.setAttribute('aria-expanded', String(appState.isMenuOpen));

  const icon = hamburgerBtn.querySelector('i');
  icon.className = appState.isMenuOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
};

// [흐름 3] API 통신 및 언어 필터 상태 변경 -> Projects 섹션 UI 렌더링
const renderProjects = () => {
  const { fetchStatus, repos, selectedLang, errorMessage } = appState;

  // 활성 필터 버튼 UI 동기화
  const filterBtns = projectsFilter.querySelectorAll('.filter-btn');
  filterBtns.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === selectedLang);
  });

  if (fetchStatus === 'loading') {
    projectsGrid.innerHTML = '';
    projectsStatus.innerHTML = `
      <div class="spinner" aria-hidden="true"></div>
      <p>GitHub 프로젝트를 불러오는 중입니다...</p>
    `;
    return;
  }

  if (fetchStatus === 'error') {
    projectsGrid.innerHTML = '';
    projectsStatus.innerHTML = `
      <p>${errorMessage || '프로젝트를 불러올 수 없습니다.'}</p>
      <button type="button" id="retry-btn" class="btn btn-outline retry-btn">
        다시 시도
      </button>
    `;
    const retryBtn = document.querySelector('#retry-btn');
    if (retryBtn) {
      retryBtn.addEventListener('click', fetchGitHubRepos);
    }
    return;
  }

  // Array.prototype.filter()를 활용한 조건별 프로젝트 필터링
  const filteredRepos =
    selectedLang === 'ALL'
      ? repos
      : repos.filter(
          (repo) =>
            repo.language &&
            repo.language.toLowerCase() === selectedLang.toLowerCase()
        );

  if (fetchStatus === 'empty' || filteredRepos.length === 0) {
    projectsGrid.innerHTML = '';
    projectsStatus.innerHTML = `<p>표시할 프로젝트가 없습니다.</p>`;
    return;
  }

  if (fetchStatus === 'success') {
    projectsStatus.innerHTML = '';
    projectsGrid.innerHTML = filteredRepos
      .map(({ name, description, html_url, language, stargazers_count }) => {
        const descText = description || '저장소 설명이 등록되지 않은 프로젝트입니다.';
        const langText = language || 'ETC';

        return `
          <article class="project-card">
            <div>
              <h3>${name}</h3>
              <p class="project-desc">${descText}</p>
            </div>
            <div class="project-meta">
              <span class="project-lang">${langText}</span>
              <span><i class="fa-regular fa-star"></i> ${stargazers_count}</span>
              <a href="${html_url}" target="_blank" rel="noopener noreferrer" class="project-link">
                코드 보기 <i class="fa-solid fa-arrow-up-right-from-square"></i>
              </a>
            </div>
          </article>
        `;
      })
      .join('');
  }
};

/* =========================================
   3. GitHub API 비동기 호출 (HTTP 상태 코드별 예외 분기)
   ========================================= */
const fetchGitHubRepos = async () => {
  appState.fetchStatus = 'loading';
  renderProjects();

  try {
    const response = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=12`
    );

    if (!response.ok) {
      if (response.status === 403) {
        throw new Error('GitHub API 시간당 호출 한도(60회)를 초과했습니다. 잠시 후 다시 시도해 주세요.');
      }
      if (response.status === 404) {
        throw new Error('해당 GitHub 사용자 계정을 찾을 수 없습니다.');
      }
      throw new Error(`서버 응답 오류가 발생했습니다. (상태 코드: ${response.status})`);
    }

    const data = await response.json();

    if (!Array.isArray(data) || data.length === 0) {
      appState.repos = [];
      appState.fetchStatus = 'empty';
    } else {
      appState.repos = data;
      appState.fetchStatus = 'success';
    }
  } catch (error) {
    console.error('GitHub API 연동 오류:', error);
    appState.errorMessage = error.message;
    appState.fetchStatus = 'error';
  } finally {
    renderProjects();
  }
};

/* =========================================
   4. 폼 유효성 검사 (Contact Section)
   ========================================= */
const setFieldError = (inputEl, errorElId, message) => {
  const errorEl = document.querySelector(`#${errorElId}`);
  if (message) {
    inputEl.classList.add('invalid');
    errorEl.textContent = message;
    return false;
  } else {
    inputEl.classList.remove('invalid');
    errorEl.textContent = '';
    return true;
  }
};

const validateForm = () => {
  const nameVal = nameInput.value.trim();
  const emailVal = emailInput.value.trim();
  const messageVal = messageInput.value.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const isNameValid = setFieldError(
    nameInput,
    'name-error',
    nameVal === '' ? '이름을 입력해 주세요.' : ''
  );

  let emailErrorMsg = '';
  if (emailVal === '') {
    emailErrorMsg = '이메일을 입력해 주세요.';
  } else if (!emailRegex.test(emailVal)) {
    emailErrorMsg = '올바른 이메일 형식이 아닙니다. (예: name@example.com)';
  }
  const isEmailValid = setFieldError(emailInput, 'email-error', emailErrorMsg);

  const isMessageValid = setFieldError(
    messageInput,
    'message-error',
    messageVal === '' ? '문의 내용을 입력해 주세요.' : ''
  );

  return isNameValid && isEmailValid && isMessageValid;
};

/* =========================================
   5. 이벤트 리스너 등록 및 초기화
   - addEventListener 선택 이유: HTML 마크업과 JS 동작을 완전히 분리하여
     유지보수성을 높이고, 동일 요소에 복수의 핸들러를 안전하게 제어하기 위함.
   ========================================= */
const init = () => {
  renderTheme();

  // 1) 다크 모드 토글 이벤트
  themeToggleBtn.addEventListener('click', () => {
    appState.theme = appState.theme === 'light' ? 'dark' : 'light';
    renderTheme();
  });

  // 2) 햄버거 메뉴 토글 및 ESC 키보드 닫기 접근성 지원
  hamburgerBtn.addEventListener('click', () => {
    appState.isMenuOpen = !appState.isMenuOpen;
    renderMobileMenu();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && appState.isMenuOpen) {
      appState.isMenuOpen = false;
      renderMobileMenu();
      hamburgerBtn.focus();
    }
  });

  // 3) 프로젝트 언어 필터링 (이벤트 위임 패턴 적용)
  // 부모 컨테이너(#projects-filter)에 단일 리스너를 등록해 자식 버튼 클릭을 효율적으로 처리
  projectsFilter.addEventListener('click', (event) => {
    const targetBtn = event.target.closest('.filter-btn');
    if (!targetBtn) return;

    appState.selectedLang = targetBtn.dataset.lang;
    renderProjects();
  });

  // 4) 네비게이션 링크 클릭 시 모바일 메뉴 닫기 & 부드러운 스크롤
  navLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const targetId = link.getAttribute('href');
      const targetSection = document.querySelector(targetId);

      if (targetSection) {
        targetSection.scrollIntoView({ behavior: 'smooth' });
      }

      if (appState.isMenuOpen) {
        appState.isMenuOpen = false;
        renderMobileMenu();
      }
    });
  });

  // 5) 스크롤 이벤트 (네비게이션 스타일 변경 & 맨 위로 버튼 표시)
  window.addEventListener('scroll', () => {
    const currentScroll = window.scrollY;
    header.classList.toggle('scrolled', currentScroll >= SCROLL_HEADER_THRESHOLD);
    scrollTopBtn.classList.toggle('visible', currentScroll >= SCROLL_TOP_THRESHOLD);
  });

  // 6) 맨 위로 이동 버튼 클릭
  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // 7) Intersection Observer 스크롤 등장 애니메이션
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('appear');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: OBSERVER_THRESHOLD }
  );

  fadeElements.forEach((el) => observer.observe(el));

  // 8) 실시간 입력 시 에러 메시지 초기화 및 폼 제출 이벤트
  [nameInput, emailInput, messageInput].forEach((input) => {
    input.addEventListener('input', () => {
      formSuccessMsg.textContent = '';
      validateForm();
    });
  });

  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (validateForm()) {
      formSuccessMsg.textContent = '메시지가 성공적으로 전송되었습니다. 감사합니다!';
      contactForm.reset();
    }
  });

  // 9) GitHub 프로젝트 목록 불러오기
  fetchGitHubRepos();
};

init();