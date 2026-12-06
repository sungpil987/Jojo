# 조용 카메라 (Jojo Silent Camera)

기본 촬영 기능을 빠르고 간단하게 쓰도록 만든 안드로이드 카메라 앱입니다. 화면을 탭해 초점을 맞추고, 핀치로 확대·축소할 수 있습니다.

## 기능

- 실시간 카메라 미리보기와 고화질 사진 촬영
- 셔터음 설정: 기기와 지역에서 허용할 때 무음 촬영
- 시스템 지역 제한이 켜져 있으면 셔터음을 재생하고 앱에서 끄지 못하도록 표시
- 후면 플래시 자동/켜짐/꺼짐
- 전면·후면 카메라 전환
- 3초·10초 촬영 타이머
- 촬영 사진을 `Pictures/Jojo Camera`에 저장하고 최근 사진 열기
- 초점 탭 및 핀치 줌

앱은 카메라 권한만 요청합니다. 사진과 영상은 기기 안에 저장되며 앱 서버로 전송하지 않습니다. 시스템이나 제조사가 강제하는 셔터음을 우회하지 않습니다.

## 개발 및 빌드

- Android Studio / Gradle
- JDK 17
- Android SDK 36
- Android 10 이상 (API 29+)

```sh
gradle assembleDebug
```

APK 위치: `app/build/outputs/apk/debug/app-debug.apk`

GitHub Actions는 `main` 브랜치 푸시와 수동 실행 시 Debug APK를 빌드하고 `jojo-silent-camera-apk` artifact로 업로드합니다.
