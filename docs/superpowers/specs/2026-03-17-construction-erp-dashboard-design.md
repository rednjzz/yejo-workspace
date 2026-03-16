# 건설회사 ERP 프로젝트 관리 대시보드

## 개요

건설회사 ERP 시스템의 프로젝트 관리 대시보드. 진행 중인 건설 프로젝트의 현황을 한 눈에 파악할 수 있는 메인 화면.

현재 단계에서는 프론트엔드만 구현하며, 목(mock) 데이터를 사용한다. 나중에 Rails 모델과 Inertia props로 실제 데이터를 연결할 수 있는 구조로 설계한다. 데스크톱 우선으로 구현하며, 반응형은 이후 단계에서 다룬다.

## 레이아웃

넓은 사이드바(텍스트 레이블 포함) + 상단 헤더 + 메인 콘텐츠 영역의 3분할 구조.

- **사이드바**: shadcn/ui `sidebar` 컴포넌트 사용 (`SidebarProvider` + `SidebarInset` 패턴), collapsible 지원
- **헤더**: 페이지 제목 + `SidebarTrigger` + 사용자 프로필/액션
- **메인 콘텐츠**: 아래 섹션들로 구성

### Inertia 레이아웃 연결

per-page 방식으로 레이아웃을 적용한다. 대시보드 페이지 컴포넌트에서 `.layout` 속성을 지정:

```tsx
DashboardIndex.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>
```

기존 `inertia_example` 페이지는 레이아웃 없이 그대로 유지되므로 깨지지 않는다. `inertia.tsx`의 전역 기본 레이아웃은 수정하지 않는다.

## 사이드바 메뉴

| 메뉴 | Hugeicons 아이콘 | 설명 |
|------|-----------------|------|
| 대시보드 | `Home09Icon` | 프로젝트 현황 요약 (이 페이지) |
| 프로젝트 | `Folder01Icon` | 프로젝트 목록/상세 (placeholder) |
| 일정 | `Calendar03Icon` | 공정 일정 관리 (placeholder) |
| 예산 | `MoneyBag02Icon` | 예산 관리 (placeholder) |
| 설정 | `Settings02Icon` | 시스템 설정 (placeholder) |

현재는 대시보드만 활성 상태이고, 나머지 메뉴는 placeholder로 둔다. 정확한 아이콘 이름은 구현 시 `@hugeicons/core-free-icons`에서 확인 후 조정 가능.

## 메인 콘텐츠 구성

### 1. 페이지 헤더
- 제목: "프로젝트 대시보드"
- 우측: "+ 새 프로젝트" 버튼 (비활성/placeholder)

### 2. KPI 요약 카드 (3개, 가로 배치)
- **전체 프로젝트**: 총 프로젝트 수 + 이번 달 증감
- **평균 진행률**: 백분율 표시
- **총 예산**: 금액 표시 (₩ 단위)

shadcn/ui `card` 컴포넌트 사용.

### 3. 2단 레이아웃 (grid: 3fr 2fr)

**왼쪽 — 프로젝트 목록**
- 각 행: 프로젝트 이름 + 진행률 바 + 상태 배지 (정상/주의/지연)
- 상태별 색상: 정상=green, 주의=amber, 지연=red
- shadcn/ui `badge` 컴포넌트 사용
- 클릭 불가 (현재는 상세 페이지 없음)

**오른쪽 — 사이드 패널 (2개 카드 세로 배치)**
- **최근 활동**: 최근 프로젝트 활동 피드 (텍스트 목록)
- **상태 분포**: Tailwind CSS div 기반의 간단한 수평 바 + 범례 (차트 라이브러리 사용하지 않음)

## 목 데이터

`app/frontend/lib/mock-data.ts`에 타입과 데이터를 함께 정의한다. 기존 `types/index.ts`는 Inertia 관련 공유 타입 전용으로 유지하고, 대시보드 전용 타입은 목 데이터 파일에 co-locate.

```typescript
export interface Project {
  id: number
  name: string
  status: 'normal' | 'warning' | 'delayed'
  progress: number
  budget: number
}

export interface Activity {
  id: number
  message: string
  createdAt: string
}

export interface DashboardSummary {
  totalProjects: number
  newThisMonth: number
  averageProgress: number
  totalBudget: number
}
```

## 파일 구조

```
app/frontend/
├── components/
│   ├── layouts/
│   │   └── app-layout.tsx          # 사이드바+헤더 공유 레이아웃
│   ├── app-sidebar.tsx             # 사이드바 컴포넌트
│   └── ui/                         # shadcn/ui 컴포넌트들
│       ├── button.tsx              (기존)
│       ├── sidebar.tsx             (npx shadcn@latest add sidebar — 의존성 자동 설치됨)
│       ├── card.tsx                (npx shadcn@latest add card)
│       └── badge.tsx               (npx shadcn@latest add badge)
├── lib/
│   ├── utils.ts                    (기존)
│   └── mock-data.ts                # 타입 + 목 데이터
├── pages/
│   └── dashboard/
│       └── index.tsx               # 대시보드 페이지
```

> Note: `npx shadcn@latest add sidebar` 실행 시 `sheet`, `tooltip`, `separator`, `input`, `skeleton` 등 의존 컴포넌트가 `ui/`에 자동 생성됨.

## Rails 측 변경

- `app/controllers/dashboard_controller.rb` 생성
  - `#index` 액션: `render inertia: 'dashboard/index'`
  - 인증 필수 (기본 `ApplicationController`의 `Authentication` concern 적용)
- `config/routes.rb`: root를 `dashboard#index`로 변경
- 기존 `inertia_example` 관련 코드는 유지 (삭제하지 않음)

## 검증 방법

1. `bin/dev`로 개발 서버 실행
2. 브라우저에서 `localhost:3100` 접속 (인증 필요 시 로그인 후)
3. 사이드바 + 헤더가 포함된 대시보드 레이아웃 확인
4. KPI 카드 3개, 프로젝트 목록(진행률 바 포함), 최근 활동, 상태 분포 표시 확인
5. 사이드바 collapse/expand 동작 확인
6. `/inertia-example` 경로로 기존 페이지가 정상 동작하는지 확인 (회귀 테스트)
7. `npm run check`로 TypeScript 타입 에러 없음 확인
8. `bin/rubocop`으로 Ruby 린트 통과 확인
