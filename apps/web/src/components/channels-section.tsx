"use client";

import { useState, type FormEvent } from "react";
import { useI18n, LANGUAGE_OPTIONS } from "../lib/i18n";
import { hasValidationIssue } from "../lib/orpc-validation";
import {
  useChannels,
  useCreateChannel,
  useDeleteChannel,
  useUpdateChannel,
} from "../hooks/use-channels";
import {
  Button,
  ButtonDanger,
  ButtonSecondary,
  ErrorBox,
  Input,
  Label,
  SegmentedControl,
  Spinner,
} from "./ui";

/**
 * Alert channel management (R11/R12). MVP supports one Telegram channel per
 * user; chat id + notification message language are the configurable fields.
 */

/** Notification language options come from lib/i18n.tsx (shared). */

export function ChannelsSection() {
  const { t } = useI18n();
  const { data, isLoading, isError } = useChannels();
  const createChannel = useCreateChannel();
  const updateChannel = useUpdateChannel();
  const deleteChannel = useDeleteChannel();

  const [chatId, setChatId] = useState("");
  const [language, setLanguage] = useState<"en" | "zh">("en");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  /** id of the channel currently being updated (enable/disable or language).
   *  Only that row shows pending state; other rows stay interactive. */
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const channels = data?.channels ?? [];

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!/^\d+$/.test(chatId.trim())) {
      setErrorMessage(t("channels.chatIdInvalid"));
      return;
    }

    try {
      await createChannel.mutateAsync({
        channelType: "telegram",
        chatId: chatId.trim(),
        language,
      });
      setChatId("");
      setLanguage("en");
    } catch (err) {
      // Point at the chat-id field when the server rejected the input.
      setErrorMessage(
        hasValidationIssue(err, "chatId")
          ? t("channels.chatIdInvalid")
          : t("channels.addError"),
      );
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setErrorMessage(null);
    try {
      await deleteChannel.mutateAsync(id);
    } catch {
      setErrorMessage(t("channels.deleteError"));
    } finally {
      setDeletingId(null);
    }
  };

  // Each channel's message language; a missing/invalid config value defaults to English.
  const channelLanguage = (channel: (typeof channels)[number]): "en" | "zh" => {
    const raw = (channel.config as Record<string, unknown> | null)?.language;
    return raw === "zh" ? "zh" : "en";
  };

  return (
    <div className="space-y-4">
      {isLoading ? <Spinner label={t("channels.loading")} /> : null}
      {isError ? (
        <ErrorBox message={t("channels.loadError")} />
      ) : null}

      {channels.length > 0 ? (
        <div className="border-t border-[var(--border-subtle)]">
          {channels.map((channel) => {
            const lang = channelLanguage(channel);
            return (
              <div
                key={channel.id}
                className="flex flex-col gap-3 border-b border-[var(--border-subtle)] py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-[var(--text)]">
                    {t("channels.rowTitle", { id: String(channel.config.chatId ?? "?") })}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
                    {channel.enabled ? t("channels.enabled") : t("channels.disabled")}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <SegmentedControl
                    label={t("channels.languageLabel")}
                    options={LANGUAGE_OPTIONS}
                    value={lang}
                    disabled={updatingId === channel.id}
                    onChange={(next) => {
                      setUpdatingId(channel.id);
                      updateChannel.mutate(
                        { id: channel.id, language: next },
                        {
                          onSettled: () => setUpdatingId(null),
                          onError: () => setErrorMessage(t("channels.updateError")),
                        },
                      );
                    }}
                  />
                  <ButtonSecondary
                    onClick={() => {
                      setUpdatingId(channel.id);
                      updateChannel.mutate(
                        { id: channel.id, enabled: !channel.enabled },
                        {
                          onSettled: () => setUpdatingId(null),
                          onError: () => setErrorMessage(t("channels.updateError")),
                        },
                      );
                    }}
                    disabled={updatingId === channel.id}
                  >
                    {channel.enabled ? t("channels.disable") : t("channels.enable")}
                  </ButtonSecondary>
                  <ButtonDanger
                    onClick={() => handleDelete(channel.id)}
                    disabled={deletingId === channel.id || deleteChannel.isPending}
                  >
                    {deletingId === channel.id ? t("channels.deleting") : t("channels.delete")}
                  </ButtonDanger>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="font-serif text-[15px] text-[var(--text-muted)]">{t("channels.empty")}</p>
      )}

      <form onSubmit={onSubmit} className="max-w-md space-y-4 border-t border-[var(--border-subtle)] pt-6">
        <div>
          <Label htmlFor="chat-id">{t("channels.chatIdLabel")}</Label>
          <Input
            id="chat-id"
            type="text"
            inputMode="numeric"
            required
            placeholder={t("channels.chatIdPlaceholder")}
            value={chatId}
            onChange={(e) => setChatId(e.target.value)}
            disabled={createChannel.isPending}
          />
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {t("channels.chatIdHint")}
            <code className="ml-1 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--text)]">123456789</code>.
          </p>
        </div>
        <div>
          <Label>{t("channels.languageLabel")}</Label>
          <SegmentedControl
            label={t("channels.languageLabel")}
            options={LANGUAGE_OPTIONS}
            value={language}
            onChange={setLanguage}
          />
        </div>
        {errorMessage ? <ErrorBox message={errorMessage} /> : null}
        <Button type="submit" disabled={createChannel.isPending}>
          {createChannel.isPending ? <Spinner label={t("channels.adding")} /> : t("channels.add")}
        </Button>
      </form>
    </div>
  );
}