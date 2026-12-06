# ASHEN CROWN

세븐나이츠 초창기의 수집형 턴제 RPG 구조에서 영감을 받은 Android 전용 가로형 게임 프로토타입입니다. 원작 캐릭터와 원화는 사용하지 않고 독자적인 세계관과 임시 캐릭터 표현으로 구성했습니다.

## 현재 빌드

- Godot 4.7.2 네이티브 Android 앱
- 가로 전체 화면, 16:9 기준 레이아웃
- 로비, 모험, 요일 던전, 결투장, 무한의 탑, 영웅 도감
- 5인 파티, 7개 지역, 영웅 5명과 스킬 설명
- 3라운드 턴제 전투, 스킬 사용, 배속/자동 토글, 로컬 저장
- 웹 페이지, WebView, Capacitor 의존성 없음

## 빌드

Godot 4.7.2 Android export templates와 Android SDK를 설치한 뒤 Godot에서 `Android` 프리셋을 export하거나 다음 명령을 실행합니다.

```sh
godot --headless --path . --editor --quit
godot --headless --path . --export-release Android apk-download/ashen-crown.apk
```

GitHub Actions는 `main` 브랜치에 반영될 때 APK를 빌드해 `ashen-crown-apk` artifact로 올립니다.

## 조작

- 아래 탭을 눌러 각 콘텐츠 화면 이동
- 모험/던전/결투장/무한의 탑에서 전투 시작
- 전투 화면을 눌러 턴 진행, 오른쪽 버튼으로 스킬 사용
- 오른쪽 위 버튼으로 자동 전투와 2배속 전환
- 영웅 도감에서 초상화를 눌러 스킬/설명 보기

폰트: Noto Sans CJK KR, SIL Open Font License 1.1. `Fonts/OFL-LICENSE.txt` 참조.

APK workflow: `.github/workflows/android-apk.yml` runs on pushes to `main` and exports only an Android package.
