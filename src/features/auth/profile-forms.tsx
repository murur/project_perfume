'use client'

import { useActionState, useRef, useState } from 'react'
import {
  changePassword,
  updateProfile,
  withdrawAccount,
  type ProfileFeedback,
} from './profile-actions'
import type { CurrentUser } from './session'

const initialState: ProfileFeedback = {}

function Feedback({ state }: { state: ProfileFeedback }) {
  return state.message ? (
    <p className="notice" role={state.success ? 'status' : 'alert'}>
      {state.message}
    </p>
  ) : null
}

export function ProfileForm({
  user,
}: {
  user: Pick<CurrentUser, 'name' | 'phone' | 'address'>
}) {
  const [state, action, pending] = useActionState(updateProfile, initialState)
  const [name, setName] = useState(user.name)
  const [phone, setPhone] = useState(user.phone)
  const [address, setAddress] = useState(user.address)
  return (
    <form action={action} className="grid gap-4" aria-busy={pending}>
      <label className="field">
        이름
        <input
          name="name"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={120}
          required
        />
      </label>
      <label className="field">
        전화번호
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          maxLength={30}
        />
      </label>
      <label className="field">
        주소
        <input
          name="address"
          autoComplete="street-address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          maxLength={512}
        />
      </label>
      <Feedback state={state} />
      <button className="button" disabled={pending}>
        {pending ? '저장 중…' : '회원 정보 저장'}
      </button>
    </form>
  )
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initialState)
  return (
    <form action={action} className="grid gap-4" aria-busy={pending}>
      <label className="field">
        현재 비밀번호
        <input
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          maxLength={256}
          required
        />
      </label>
      <label className="field">
        새 비밀번호 (15~128자)
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          maxLength={256}
          required
        />
      </label>
      <label className="field">
        새 비밀번호 확인
        <input
          name="confirmation"
          type="password"
          autoComplete="new-password"
          maxLength={256}
          required
        />
      </label>
      <Feedback state={state} />
      <button className="button" disabled={pending}>
        {pending ? '변경 중…' : '비밀번호 변경'}
      </button>
    </form>
  )
}

export function WithdrawDialog() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [state, action, pending] = useActionState(withdrawAccount, initialState)
  return (
    <>
      <button
        type="button"
        className="button-outline"
        onClick={() => dialog.current?.showModal()}
      >
        회원 탈퇴
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="withdraw-title"
        aria-describedby="withdraw-info"
        onCancel={(event) => {
          if (pending) event.preventDefault()
        }}
        onClose={(event) => event.currentTarget.querySelector('form')?.reset()}
        className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%_-_2rem)] max-w-md overflow-y-auto rounded-[var(--radius-md)] border border-[var(--line)] bg-[var(--surface)] p-6 text-[var(--ink)] backdrop:bg-black/45"
      >
        <h2 className="section-small-title" id="withdraw-title">
          회원 탈퇴
        </h2>
        <p className="mb-5" id="withdraw-info">
          저장한 회원 정보와 장바구니, 위시리스트, 후기가 삭제됩니다. 주문
          기록은 익명으로 남습니다.
        </p>
        <form action={action} className="grid gap-4" aria-busy={pending}>
          <label className="field">
            현재 비밀번호
            <input
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              maxLength={256}
              required
            />
          </label>
          <Feedback state={state} />
          <div className="button-row">
            <button
              type="button"
              className="button-outline"
              onClick={() => dialog.current?.close()}
              disabled={pending}
            >
              돌아가기
            </button>
            <button className="button" disabled={pending}>
              {pending ? '처리 중…' : '탈퇴 확인'}
            </button>
          </div>
        </form>
      </dialog>
    </>
  )
}
