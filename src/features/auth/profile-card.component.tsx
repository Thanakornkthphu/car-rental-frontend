"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Mail, Pencil, User as UserIcon, X } from "lucide-react";
import type { User } from "@/core/types/user.type";
import { Button } from "@/core/components/button.component";
import { Card } from "@/core/components/card.component";
import { Input } from "@/core/components/input.component";
import { Avatar } from "@/core/components/avatar.component";
import { formatDate } from "@/core/utils/format.util";
import { cn } from "@/core/utils/cn.util";
import { getApiErrorMessage } from "@/core/utils/api-error.util";
import { updateMyProfile, uploadMyAvatar } from "@/features/auth/profile-client.service";

interface ProfileCardProps {
  user: User;
  bookingCount: number;
}

export function ProfileCard({ user, bookingCount }: ProfileCardProps) {
  const router = useRouter();
  const avatarInput = useRef<HTMLInputElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState({ name: user.name, email: user.email });
  const [avatar, setAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => () => {
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
  }, [avatarPreview]);

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    let profileSaved = false;
    try {
      await updateMyProfile(draft);
      profileSaved = true;
      if (avatar) await uploadMyAvatar(avatar);
      setIsEditing(false);
      setAvatar(null);
      setAvatarPreview(null);
      setNotice("Profile updated.");
    } catch (error) {
      setError((profileSaved ? "Name and email saved. " : "") + getApiErrorMessage(error, "Unable to save your changes. Please try again."));
    } finally {
      setSaving(false);
      router.refresh();
    }
  }

  return (
    <Card padding="lg" className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <h2 id="profile-card-title" className="font-semibold text-foreground">Personal information</h2>
        <Button
          type="button"
          testId={isEditing ? "profile-cancel-button" : "profile-edit-button"}
          variant="ghost"
          size="sm"
          className="shrink-0 text-brand!"
          disabled={saving}
          aria-expanded={isEditing}
          aria-controls="profile-card-information"
          onClick={() => {
            setDraft({ name: user.name, email: user.email });
            setAvatar(null);
            setAvatarPreview(null);
            setError(null);
            setNotice(null);
            setIsEditing((editing) => !editing);
          }}
        >
          {isEditing ? <X className="size-4" aria-hidden="true" /> : <Pencil className="size-4" aria-hidden="true" />}
          {isEditing ? "Cancel" : "Edit"}
        </Button>
      </div>
      <input ref={avatarInput} id="profile-avatar-input" name="avatar" type="file" accept="image/jpeg,image/png,image/webp" data-testid="profile-avatar-input" disabled={saving} className="sr-only" onChange={(event) => {
        const file = event.target.files?.[0] ?? null;
        if (file && (file.size > 5 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp"].includes(file.type))) {
          event.target.value = "";
          setAvatar(null);
          setAvatarPreview(null);
          setError("Choose a JPEG, PNG or WebP image smaller than 5 MB.");
          return;
        }
        setError(null);
        setAvatar(file);
        setAvatarPreview(file ? URL.createObjectURL(file) : null);
      }} />
      <button type="button" data-testid="profile-avatar-choose-button" aria-label="Choose profile photo" disabled={saving} onClick={() => {
        setIsEditing(true);
        avatarInput.current?.click();
      }} className="relative inline-flex w-fit cursor-pointer rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-default">
        <Avatar src={isEditing && avatarPreview ? avatarPreview : user.avatarUrl} alt="Profile photo" className={cn("size-24 border border-border", isEditing && "cursor-pointer hover:opacity-90")} />
        <span aria-hidden="true" className="absolute bottom-0 right-0 flex size-6 items-center justify-center rounded-full border border-border bg-white text-foreground shadow-sm">
          <Pencil className="size-3" />
        </span>
      </button>
      <div id="profile-card-information">
        {isEditing ? (
          <form method="post" aria-labelledby="profile-card-title" data-testid="profile-edit-form" className="flex flex-col gap-5" onSubmit={handleSave}>
            <Input
              label="Full name *"
              name="name"
              testId="profile-name-input"
              autoComplete="name"
              maxLength={100}
              disabled={saving}
              value={draft.name}
              onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
              required
              className="h-12! text-base! focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            />
            <Input
              label="Email *"
              name="email"
              type="email"
              inputMode="email"
              testId="profile-email-input"
              autoComplete="email"
              maxLength={254}
              disabled={saving}
              autoCapitalize="none"
              spellCheck={false}
              value={draft.email}
              onChange={(event) => setDraft((current) => ({ ...current, email: event.target.value }))}
              required
              className="h-12! text-base! focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            />
            <Button type="submit" testId="profile-save-button" loading={saving} className="w-full">Save changes</Button>
          </form>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <UserIcon className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              <p className="break-words font-medium text-foreground">{user.name}</p>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              <p className="min-w-0 break-all text-foreground">{user.email}</p>
            </div>
          </div>
        )}
      </div>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {notice && <p role="status" className="text-sm text-foreground">{notice}</p>}
      <div className="flex items-center gap-3">
        <CalendarDays className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <p className="text-foreground">Member since {formatDate(user.createdAt)}</p>
      </div>
      <div className="border-t border-border pt-4 text-sm text-muted-foreground">
        {bookingCount} total {bookingCount === 1 ? "booking" : "bookings"}
      </div>
    </Card>
  );
}
