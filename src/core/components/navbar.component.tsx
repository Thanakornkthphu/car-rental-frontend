import Link from "next/link";
import Image from "next/image";
import { LogOut, Shield } from "lucide-react";
import type { User } from "@/core/types/user.type";
import { Container } from "@/core/components/container.component";
import { ThemeToggle } from "@/core/components/theme-toggle.component";
import { MobileNavToggle } from "@/core/components/mobile-nav-toggle.component";
import { Button, buttonVariants } from "@/core/components/button.component";

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
}

function NavLinks({ user, idPrefix }: { user: User | null; idPrefix: string }) {
  return (
    <>
      <Link href="/cars" data-testid={`${idPrefix}-cars-link`} className="text-sm font-medium text-foreground hover:text-brand">
        Cars
      </Link>
      <Link href="/about" data-testid={`${idPrefix}-about-link`} className="text-sm font-medium text-foreground hover:text-brand">
        About
      </Link>
      {user && (
        <>
          <Link href="/bookings" data-testid={`${idPrefix}-bookings-link`} className="text-sm font-medium text-foreground hover:text-brand">
            My Bookings
          </Link>
          <Link href="/profile" data-testid={`${idPrefix}-profile-link`} className="text-sm font-medium text-foreground hover:text-brand">
            Profile
          </Link>
          {user.isAdmin && (
            <Link
              href="/admin/cars"
              data-testid={`${idPrefix}-admin-link`}
              className="flex items-center gap-1 text-sm font-medium text-foreground hover:text-brand"
            >
              <Shield className="size-4" aria-hidden="true" />
              Admin
            </Link>
          )}
        </>
      )}
    </>
  );
}

export function Navbar({ user, onLogout }: NavbarProps) {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
      <Container size="wide" className="relative flex h-16 items-center justify-between min-[1410px]:!px-0">
        <Link href="/" data-testid="nav-home-link" className="flex shrink-0 items-center gap-1 text-lg font-semibold text-foreground">
          <Image
            src="/images/brand/prompt-drive-icon.png"
            alt=""
            width={70}
            height={70}
            className="h-auto w-8 shrink-0 sm:w-10"
            unoptimized
          />
          Prompt Drive
        </Link>
        <nav className="hidden items-center gap-6 sm:flex">
          <NavLinks user={user} idPrefix="nav" />
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {user ? (
            <form action={onLogout} data-testid="nav-logout-form">
              <Button testId="nav-logout-button" variant="ghost" size="sm" type="submit">
                <LogOut className="size-4" aria-hidden="true" />
                Logout
              </Button>
            </form>
          ) : (
            <Link href="/login" data-testid="nav-login-signup-link" className={buttonVariants("primary", "sm", "h-9")}>
              Login / Sign up
            </Link>
          )}
          <MobileNavToggle>
            <NavLinks user={user} idPrefix="nav-mobile" />
          </MobileNavToggle>
        </div>
      </Container>
    </header>
  );
}
