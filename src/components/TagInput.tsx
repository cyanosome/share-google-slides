"use client";

import React, { useMemo, useState } from "react";
import { Hash, Plus, X } from "lucide-react";
import {
  DEFAULT_SUGGESTED_TAGS,
  formatTagWithHash,
  mergeUniqueTags,
  normalizeTagName,
} from "@/lib/tagUtils";

interface TagInputProps {
  tags: string[];
  onChange: (nextTags: string[]) => void;
  suggestions: { tag: string; count: number }[];
  disabled?: boolean;
}

export const TagInput: React.FC<TagInputProps> = ({
  tags,
  onChange,
  suggestions,
  disabled = false,
}) => {
  const [inputValue, setInputValue] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const selectedKeys = useMemo(
    () => new Set(tags.map((t) => normalizeTagName(t).toLowerCase())),
    [tags]
  );

  const normalizedQuery = normalizeTagName(inputValue).toLowerCase();

  const matchingSuggestions = useMemo(() => {
    const pool = suggestions.length > 0
      ? suggestions
      : DEFAULT_SUGGESTED_TAGS.map((tag) => ({ tag, count: 0 }));

    return pool
      .filter((item) => {
        const key = normalizeTagName(item.tag).toLowerCase();
        if (selectedKeys.has(key)) return false;
        if (!normalizedQuery) return true;
        return key.includes(normalizedQuery);
      })
      .slice(0, 8);
  }, [suggestions, selectedKeys, normalizedQuery]);

  const addTag = (raw: string) => {
    const clean = normalizeTagName(raw);
    if (!clean) return;
    onChange(mergeUniqueTags(tags, [clean]));
    setInputValue("");
  };

  const removeTag = (tagToRemove: string) => {
    const key = normalizeTagName(tagToRemove).toLowerCase();
    onChange(tags.filter((t) => normalizeTagName(t).toLowerCase() !== key));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (normalizeTagName(inputValue)) {
        addTag(inputValue);
      }
      return;
    }
    if (e.key === " " && inputValue.trim().startsWith("#") && normalizeTagName(inputValue)) {
      e.preventDefault();
      addTag(inputValue);
      return;
    }
    if (e.key === "Backspace" && !inputValue && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    }
  };

  return (
    <div className="space-y-2">
      {/* Selected Tag Chips + Input */}
      <div className="relative">
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-2 focus-within:border-zinc-900">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-full bg-zinc-950 px-2.5 py-0.5 font-mono text-[11px] font-medium text-white"
            >
              <span>{formatTagWithHash(tag)}</span>
              {!disabled && (
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  aria-label={`${formatTagWithHash(tag)} を削除`}
                  className="rounded-full text-zinc-300 hover:text-white cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </span>
          ))}

          <div className="flex min-w-[160px] flex-1 items-center gap-1">
            <Hash className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
            <input
              id="tpl-tags-input"
              type="text"
              disabled={disabled}
              value={inputValue}
              onFocus={() => setIsFocused(true)}
              onBlur={() => {
                window.setTimeout(() => setIsFocused(false), 150);
              }}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="#ピッチ や #ダーク を入力して Enter..."
              aria-label="タグ入力（#で追加）"
              className="w-full bg-transparent font-mono text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
            />
            {normalizeTagName(inputValue) && !disabled && (
              <button
                type="button"
                onClick={() => addTag(inputValue)}
                className="inline-flex shrink-0 items-center gap-0.5 rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-700 hover:bg-zinc-100 cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                追加
              </button>
            )}
          </div>
        </div>

        {/* Autocomplete Dropdown */}
        {isFocused && matchingSuggestions.length > 0 && !disabled && (
          <div
            data-testid="tag-suggestions-dropdown"
            className="absolute z-20 mt-1 w-full rounded-xl border border-zinc-200 bg-white p-1.5 shadow-md"
          >
            <div className="px-2 py-1 font-mono text-[10px] text-zinc-400">
              既存タグ・テーマ候補（クリックで追加）
            </div>
            <div className="flex flex-wrap gap-1.5 p-1">
              {matchingSuggestions.map((item) => (
                <button
                  key={item.tag}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    addTag(item.tag);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-[11px] text-zinc-700 transition-colors hover:border-zinc-950 hover:bg-zinc-950 hover:text-white cursor-pointer"
                >
                  <span>{formatTagWithHash(item.tag)}</span>
                  {item.count > 0 && (
                    <span className="text-[9px] opacity-60">({item.count})</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Quick Pick Existing / Theme Tags */}
      {matchingSuggestions.length > 0 && !disabled && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[10px] text-zinc-400">おすすめ:</span>
          {matchingSuggestions.slice(0, 6).map((item) => (
            <button
              key={item.tag}
              type="button"
              onClick={() => addTag(item.tag)}
              className="rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 font-mono text-[10.5px] text-zinc-600 transition-colors hover:border-zinc-400 hover:text-zinc-950 cursor-pointer"
            >
              + {formatTagWithHash(item.tag)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
