# 프로젝트 명령어 모음집
## 프로젝트 생성 명령어
```npx create-expo-app appname --template```
-> Blank(Typescript) 선택

## 프로젝트 실행 명령어
```npx expo start```
이후에 'a' 키 눌러서 안드로이드에 실행
* 단 사전에, android 시뮬레이터 실행하거나 기기 연결

## 프로젝트 배포 명령어
0. ```winget install --id Git.Git -e --source winget``` -> git 사전 설치 필요
1. ```npm install -g eas-cli``` -> 배포용 도구(eas) 설치
2. ```eas login``` -> eas 로그인(=expo 로그인)
3. ```eas build:configure``` -> 빌드 설정
4-1. ```eas build --platform android``` -> android 타깃으로 apk
4-2. 