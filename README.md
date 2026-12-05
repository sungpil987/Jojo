# ASHEN CROWN

로비에서 모험, 던전, 결투장, 무한의 탑으로 이동하는 가로 화면 턴제 RPG 프로토타입.

## 현재 버전

- 로비와 모험·던전·결투장·무한의 탑 별도 화면
- 영웅 도감, 등급·속성·이야기·능력치·액티브 2종·패시브 설명
- 속도순 행동, 기본 공격, 영웅별 스킬, 자동 전투
- 5인 파티와 콘텐츠별 전투·보상·진행도
- 승리·패배 처리, 골드 보상, 브라우저 저장
- 모바일 화면과 Android APK 지원

## 웹에서 실행

`index.html`을 브라우저에서 열면 돼. 별도 패키지 설치는 필요 없어.

## Android APK 빌드

`main` 브랜치에 변경사항을 올리면 `.github/workflows/android.yml`이 가로 고정 디버그 APK를 자동 빌드해. GitHub 저장소의 **Actions → Build Android APK**에서 완료된 실행을 열고 `ashen-crown-debug-apk` 아티팩트를 내려받으면 돼. `workflow_dispatch`로도 수동 빌드할 수 있어.

이 APK는 첫 설치·테스트용 디버그 빌드야. 스토어 배포용 서명 APK는 별도의 앱 서명 설정이 필요해.

## GitHub Pages

`.github/workflows/pages.yml`이 웹 버전을 배포해. 배포 주소는 저장소의 **Settings → Pages**에서 확인할 수 있어.

캐릭터와 세계관은 기존 작품의 이름·그림·대사를 사용하지 않는 오리지널 프로토타입이야.
