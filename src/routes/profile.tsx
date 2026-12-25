import { useT } from "@/i18n/LanguageContext";
import { useState, useEffect, useRef } from "react";
import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery } from "convex/react";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexUser } from "@/hooks/useConvexUser";
import { Avatar } from "@/components/Avatar";
import { useCardOpenMode } from "@/hooks/useCardOpenMode";
import { IntegrationsSettings } from "@/components/settings/IntegrationsSettings";
import { McpKeysSettings } from "@/components/settings/McpKeysSettings";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const { t, lang } = useT();
  const { user: sessionUser, isLoading, session } = useConvexUser();
  const { signOut } = useAuthActions();
  const userId = sessionUser?.id as Id<"users"> | undefined;
  const navigate = useNavigate();

  // Fetch user from Convex to get updated avatar
  const convexUser = useQuery(
    api.users.getByEmail,
    sessionUser?.email ? { email: sessionUser.email } : "skip",
  );

  // Use convexUser for display, fallback to sessionUser
  const user = convexUser ?? sessionUser;

  const [name, setName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { mode: cardOpenMode, setMode: setCardOpenMode } = useCardOpenMode();

  // Convex mutations
  const updateProfile = useMutation(api.users.updateProfile);
  const changePasswordMutation = useMutation(api.users.changePassword);
  const deleteAccountMutation = useMutation(api.users.deleteAccount);
  const generateAvatarUploadUrl = useMutation(
    api.users.generateAvatarUploadUrl,
  );
  const saveAvatar = useMutation(api.users.saveAvatar);
  const removeAvatar = useMutation(api.users.removeAvatar);
  const [isUpdatingName, setIsUpdatingName] = useState(false);

  // Initialize name from user data
  useEffect(() => {
    if (user && !name) {
      setName(user.name ?? "");
    }
  }, [user, name]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-3.5rem)]">
        <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" />;
  }

  const handleNameSave = async () => {
    if (name.trim() && name !== user?.name) {
      setIsUpdatingName(true);
      try {
        await updateProfile({ name: name.trim() });
      } finally {
        setIsUpdatingName(false);
      }
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      alert(t("upload.notImage"));
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert(t("upload.max5"));
      return;
    }

    setIsUploadingAvatar(true);
    try {
      // Get upload URL
      const uploadUrl = await generateAvatarUploadUrl({});

      // Upload file
      const response = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!response.ok) {
        throw new Error("Failed to upload image");
      }

      const { storageId } = await response.json();

      // Save avatar reference
      await saveAvatar({ storageId });
    } catch (err) {
      console.error("Failed to upload avatar:", err);
      alert(t("profile.avatarFailed"));
    } finally {
      setIsUploadingAvatar(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemoveAvatar = async () => {
    if (!confirm(t("profile.avatarRemove"))) return;

    try {
      await removeAvatar({});
    } catch (err) {
      console.error("Failed to remove avatar:", err);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");

    if (newPassword !== confirmPassword) {
      setPasswordError(t("profile.mismatch"));
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError(t("profile.tooShort"));
      return;
    }

    setIsChangingPassword(true);
    try {
      await changePasswordMutation({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSuccess(true);
      setTimeout(() => setPasswordSuccess(false), 3000);
    } catch (err) {
      setPasswordError(
        err instanceof Error ? err.message : t("profile.changeFailed"),
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (
      confirm(
        t("profile.deleteConfirm"),
      )
    ) {
      if (
        confirm(
          t("profile.deleteConfirm2"),
        )
      ) {
        setIsDeletingAccount(true);
        try {
          await deleteAccountMutation({});
          await signOut();
          navigate({ to: "/login" });
        } catch (err) {
          console.error("Failed to delete account:", err);
          setIsDeletingAccount(false);
        }
      }
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-8">{t("profile.title")}</h1>

      {/* Profile Info */}
      <div className="card mb-6">
        <div className="flex items-start gap-6">
          <div className="flex flex-col items-center gap-2">
            <div className="relative">
              <Avatar
                name={user?.name || ""}
                id={userId}
                imageUrl={user?.image}
                size="lg"
                className="w-20 h-20"
              />
              {isUploadingAvatar && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full">
                  <div className="animate-spin w-6 h-6 border-2 border-accent border-t-transparent rounded-full" />
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
            <div className="flex flex-col gap-1">
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingAvatar}
                className="text-xs text-accent hover:text-accent/80 transition-colors"
              >
                {t(isUploadingAvatar ? "common.uploading" : "profile.changeAvatar")}
              </button>
              {user?.image && (
                <button
                  onClick={handleRemoveAvatar}
                  className="text-xs text-dark-muted hover:text-red-400 transition-colors"
                >
                  {t("common.remove")}
                </button>
              )}
            </div>
          </div>
          <div className="flex-1">
            <h2 className="font-heading font-semibold text-lg mb-4">{t("ui.account_information")}</h2>

            {/* Name */}
            <div className="mb-4">
              <label className="block text-sm text-dark-muted mb-1">{t("auth.name")}</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input flex-1"
                />
                <button
                  onClick={handleNameSave}
                  disabled={isUpdatingName || name === user?.name}
                  className="btn-primary"
                >
                  {t(isUpdatingName ? "common.saving" : "common.save")}
                </button>
              </div>
            </div>

            {/* Email (readonly) */}
            <div className="mb-4">
              <label className="block text-sm text-dark-muted mb-1">
                {t("auth.email")}
              </label>
              <input
                type="email"
                value={user?.email || ""}
                disabled
                className="input w-full bg-dark-bg cursor-not-allowed"
              />
              <p className="text-xs text-dark-muted mt-1">
                {t("profile.emailLocked")}
              </p>
            </div>

            {/* Member since */}
            <div>
              <label className="block text-sm text-dark-muted mb-1">
                {t("profile.memberSince")}
              </label>
              <p className="text-sm">
                {session?.user?.createdAt
                  ? new Date(session.user.createdAt).toLocaleDateString(lang)
                  : t("common.unknown")}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Change Password */}
      <div className="card mb-6">
        <h2 className="font-heading font-semibold text-lg mb-4">{t("profile.changePassword")}</h2>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div>
            <label className="block text-sm text-dark-muted mb-1">
              {t("profile.currentPassword")}
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="input w-full"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-dark-muted mb-1">
              {t("profile.newPassword")}
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="input w-full"
              minLength={8}
              required
            />
          </div>
          <div>
            <label className="block text-sm text-dark-muted mb-1">
              {t("profile.confirmPassword")}
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="input w-full"
              minLength={8}
              required
            />
          </div>

          {passwordError && (
            <p className="text-red-400 text-sm">{passwordError}</p>
          )}
          {passwordSuccess && (
            <p className="text-green-400 text-sm">
              {t("profile.changed")}
            </p>
          )}

          <button
            type="submit"
            disabled={isChangingPassword}
            className="btn-primary"
          >
            {t(isChangingPassword ? "profile.changing" : "profile.changePassword")}
          </button>
        </form>
      </div>

      {/* Preferences */}
      <div className="card mb-6">
        <h2 className="font-heading font-semibold text-lg mb-4">{t("profile.preferences")}</h2>

        <div className="mb-4">
          <label className="block text-sm text-dark-muted mb-2">
            {t("profile.cardView")}
          </label>
          <div className="flex gap-2">
            <button
              onClick={() => setCardOpenMode("sidebar")}
              className={`flex-1 flex items-center gap-3 px-4 py-3 rounded-lg border transition-colors ${
                cardOpenMode === "sidebar"
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-dark-border bg-dark-bg text-dark-muted hover:text-dark-text hover:border-dark-hover"
              }`}
            >
              <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7" />
              </svg>
              <div className="text-left">
                <div className="text-sm font-medium">{t("profile.sidebar")}</div>
                <div className="text-xs text-dark-muted">{t("profile.sidebarHint")}</div>
              </div>
            </button>
            <button
              onClick={() => setCardOpenMode("fullscreen")}
              className={`flex-1 flex items-center gap-3 px-4 py-3 rounded-lg border transition-colors ${
                cardOpenMode === "fullscreen"
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-dark-border bg-dark-bg text-dark-muted hover:text-dark-text hover:border-dark-hover"
              }`}
            >
              <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
              </svg>
              <div className="text-left">
                <div className="text-sm font-medium">{t("profile.fullscreen")}</div>
                <div className="text-xs text-dark-muted">{t("profile.fullscreenHint")}</div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Remote MCP keys (Claude Code over HTTP) — always visible */}
      <McpKeysSettings email={user?.email} />

      {/* Assistant integrations (MCP + skill) — desktop only */}
      <IntegrationsSettings email={user?.email} />

      {/* Danger Zone */}
      <div className="card border-red-500/50">
        <h2 className="font-heading font-semibold text-lg text-red-400 mb-4">{t("profile.danger")}</h2>
        <p className="text-sm text-dark-muted mb-4">
          {t("profile.dangerText")}
        </p>
        <button
          onClick={handleDeleteAccount}
          disabled={isDeletingAccount}
          className="px-4 py-2 bg-red-500/20 text-red-400 rounded hover:bg-red-500/30 transition-colors"
        >
          {t(isDeletingAccount ? "common.deleting" : "profile.deleteAccount")}
        </button>
      </div>
    </div>
  );
}
