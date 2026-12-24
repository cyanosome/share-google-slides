"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Layers,
  LogIn,
  LogOut,
  Plus,
  Sparkles,
} from "lucide-react";
import { CommunityUser, DataMode } from "@/types/template";

interface HeaderProps {
  user: CommunityUser;
  dataMode?: DataMode;
  onOpenSubmit: () => void;
  onSignIn?: () => void;
  onSignOut?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  dataMode = "mock",
  onOpenSubmit,
  onSignIn,
  onSignOut,
}) => {
  const [showMemberInfo, setShowMemberInfo] = useState(false);
  const memberBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showMemberInfo) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        memberBoxRef.current &&
        !memberBoxRef.current.contains(e.target as Node)
      ) {
        setShowMemberInfo(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowMemberInfo(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showMemberInfo]);

  const showRemoteLoginBtn = dataMode === "remote" && !user.isAuthenticated;

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand Logo & Community Badge */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-950 text-white">
            <Layers className="h-4 w-4" />
          </div>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm sm:text-base font-bold tracking-tight text-zinc-950 truncate">
                Share-Slides
              </span>
              <span className="hidden sm:inline-block font-mono text-[11px] font-medium text-zinc-500">
                for Antigravity
              </span>
            </div>
            <div className="flex items-center gap-1">
              <span className="inline-flex items-center gap-1 font-mono text-[10px] font-medium text-zinc-600 whitespace-nowrap">
                <Sparkles className="h-2.5 w-2.5 shrink-0 text-zinc-900" />
                <span>Google AI Community</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right: Auth / Member Indicator + Primary Submit CTA */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {showRemoteLoginBtn ? (
            <button
              type="button"
              onClick={() => onSignIn?.()}
              data-testid="google-signin-btn"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-800 whitespace-nowrap transition-colors hover:border-zinc-900 hover:bg-zinc-50 cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Google でログイン</span>
            </button>
          ) : (
            <div className="relative" ref={memberBoxRef}>
              <button
                type="button"
                onClick={() => setShowMemberInfo((prev) => !prev)}
                className="flex items-center gap-2 rounded-full border border-zinc-200/90 bg-zinc-50 px-2 py-1.5 sm:px-2.5 text-left transition-colors hover:border-zinc-300 hover:bg-white cursor-pointer"
                aria-expanded={showMemberInfo}
                aria-label={`ログイン中のメンバー: ${user.name}`}
                title="ログイン中のコミュニティメンバー"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-900 font-mono text-[10px] font-semibold text-white">
                  {user.avatarInitials}
                </span>
                <span className="hidden md:flex flex-col leading-none">
                  <span className="text-xs font-medium text-zinc-900">
                    {user.name}
                  </span>
                  <span className="font-mono text-[10px] text-zinc-500">
                    {user.handle}
                  </span>
                </span>
                <span
                  className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                  aria-hidden="true"
                />
              </button>

              {showMemberInfo && (
                <div
                  className="absolute right-0 mt-2 w-72 rounded-xl border border-zinc-200 bg-white p-3.5 shadow-sm"
                  role="dialog"
                  aria-label="メンバーセッション情報"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        {dataMode === "remote"
                          ? "Google アカウントでログイン中"
                          : "コミュニティメンバーとしてログイン中"}
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">
                        {user.name} ({user.handle}) としてテンプレートの投稿・いいね・
                        {dataMode === "remote"
                          ? "Google Drive 複製が利用できます。"
                          : "保存が利用できます。"}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-2 rounded-md border border-zinc-100 bg-zinc-50 px-2.5 py-1.5 font-mono text-[10px] text-zinc-500">
                    <span>
                      {dataMode === "remote"
                        ? "Google OAuth + Supabase 接続"
                        : "MVP Mock Auth • localStorage 永続化有効"}
                    </span>
                    {dataMode === "remote" && onSignOut && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowMemberInfo(false);
                          onSignOut();
                        }}
                        className="inline-flex items-center gap-1 font-sans font-semibold text-zinc-700 hover:text-zinc-950 cursor-pointer"
                      >
                        <LogOut className="h-3 w-3" />
                        <span>ログアウト</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setShowMemberInfo(false);
              onOpenSubmit();
            }}
            aria-label="テンプレートを投稿する"
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-2 sm:px-3.5 text-xs sm:text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-zinc-800 active:scale-[0.99] cursor-pointer"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span className="sm:hidden">投稿する</span>
            <span className="hidden sm:inline">テンプレートを投稿する</span>
          </button>
        </div>
      </div>
    </header>
  );
};
