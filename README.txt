[토익 제로 (TOEIC Zero) v6 — 원클릭 바로 설치(PWA) & GitHub Pages 완벽 대응]

1. v6 핵심 수정 사항
   - sw.js 내비게이션 요청 오류(new Request(navigateReq, init) TypeError) 완전 수정
   - index.html <head> 최상단에서 beforeinstallprompt 즉시 포착 (대용량 단어 스크립트 로드 전 포착)
   - manifest.json start_url("./") 및 .nojekyll 추가로 GitHub Pages 정식 앱 설치 완벽 지원
   - 설치 안내 모달에 실시간 PWA 상태 진단(HTTPS / manifest / icons / sw.js) 추가

2. GitHub Pages 업데이트 방법
   - 이 ZIP 파일의 압축을 푼 뒤 폴더 안의 모든 파일(index.html, manifest.json, sw.js, .nojekyll, css, js, icons 등)을
     GitHub 저장소(toeic-zero)의 Add file -> Upload files 에 덮어쓰고 Commit changes 하세요.
   - 1~2분 뒤 일반 크롬 창(시크릿 모드 제외!)에서 접속하면 상단 버튼이 [📲 바로 설치]로 바뀌며
     클릭 즉시 브라우저 설치 팝업이 뜹니다.
