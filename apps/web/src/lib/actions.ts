'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import {
  createThread,
  createPost,
  softDeleteThread as _softDeleteThread,
  softDeletePost as _softDeletePost,
  pinThread as _pinThread,
  lockThread as _lockThread,
} from './forum'

export async function submitThread(categorySlug: string, formData: FormData) {
  const categoryId = formData.get('category_id') as string
  const title      = (formData.get('title') as string).trim()
  const body       = (formData.get('body') as string).trim()

  if (!title || !body || !categoryId) return

  const thread = await createThread({ category_id: categoryId, title, body })
  revalidatePath(`/${categorySlug}`)
  redirect(`/${categorySlug}/${thread.id}`)
}

export async function submitPost(threadId: string, categorySlug: string, formData: FormData) {
  const body = (formData.get('body') as string).trim()
  if (!body) return

  await createPost({ thread_id: threadId, body })
  revalidatePath(`/${categorySlug}/${threadId}`)
}

export async function softDeleteThread(id: string) {
  await _softDeleteThread(id)
  revalidatePath('/')
  redirect('/')
}

export async function softDeletePost(id: string) {
  await _softDeletePost(id)
}

export async function pinThread(id: string, pinned: boolean) {
  await _pinThread(id, pinned)
  revalidatePath('/')
}

export async function lockThread(id: string, locked: boolean) {
  await _lockThread(id, locked)
}
