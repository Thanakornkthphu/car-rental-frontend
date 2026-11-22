"use client";

import { useState } from "react";
import { CalendarDays, Mail, Pencil, User as UserIcon, X } from "lucide-react";
import type { User } from "@/core/types/user.type";
import { Button } from "@/core/components/button.component";
import { Card } from "@/core/components/card.component";
import { Input } from "@/core/components/input.component";
import { formatDate } from "@/core/utils/format.util";

interface ProfileCardProps {
  user: User;
  bookingCount: number;
}

export function ProfileCard({ user, bookingCount }: ProfileCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState({ name: user.name, email: user.email });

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
          aria-expanded={isEditing}
          aria-controls="profile-card-information"
          onClick={() => {
            setDraft({ name: user.name, email: user.email });
            setIsEditing((editing) => !editing);
          }}
        >
          {isEditing ? <X className="size-4" aria-hidden="true" /> : <Pencil className="size-4" aria-hidden="true" />}
          {isEditing ? "Cancel" : "Edit"}
        </Button>
      </div>
      <div id="profile-card-information">
        {isEditing ? (
          <form method="post" aria-labelledby="profile-card-title" data-testid="profile-edit-form" className="flex flex-col gap-5" onSubmit={(event) => event.preventDefault()}>
            <Input
              label="Full name *"
              name="name"
              testId="profile-name-input"
              autoComplete="name"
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
              autoCapitalize="none"
              spellCheck={false}
              value={draft.email}
              onChange={(event) => setDraft((current) => ({ ...current, email: event.target.value }))}
              required
              className="h-12! text-base! focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            />
            <Button type="submit" testId="profile-save-button" disabled className="w-full">Save changes</Button>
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
