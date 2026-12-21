# AI에서 왜 1위가 아닐까 — GenRank 진단

GenRank 공모전 개발 트랙 제출용 웹앱입니다. 브랜드명/업종을 입력하면
GenRank API의 실제 데이터로 카테고리 순위, 순위 변화, AI 서비스별 언급,
인용 출처를 진단해 보여줍니다.

- 배포: https://genrank-ai-diagnosis.netlify.app
- 저장소: https://github.com/jaetech82/genrank-ai-diagnosis
- 출처: GenRank.com (화면에 측정 주와 함께 표기)

## 구성

- `index.html` — 진단 UI
- `netlify/functions/diagnose.js` — GenRank API 프록시 (서버에서만 키 사용)
- `netlify.toml` — Netlify 배포 설정

## 보안

- GenRank API 키는 코드와 저장소에 넣지 않습니다.
- Netlify 사이트 설정 > 환경변수에 `GENRANK_API_KEY`로만 등록합니다.
- 키는 브라우저로 전송되지 않습니다.

## 실행 방법

1. 배포 주소를 엽니다.
2. 브랜드명(예: ChatGPT)이나 업종(예: 온라인 커뮤니티)을 입력합니다.
3. 진단 시작을 누르면 순위·변화·AI별 언급·인용 출처가 표시됩니다.

## 제출 체크리스트

- [x] 공개 GitHub 저장소
- [x] Netlify 공개 배포
- [x] 실제 진단 기능 (GenRank API 연동)
- [x] 출처: GenRank.com + 측정 주 표기
- [ ] Netlify 환경변수 GENRANK_API_KEY 등록 후 재배포 확인
