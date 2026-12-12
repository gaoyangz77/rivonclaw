import { useTranslation } from "react-i18next";
import { TkTagInput } from "../design-system/index.js";

interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
}

export function TagInput({ tags, onChange, placeholder }: TagInputProps) {
  const { t } = useTranslation();
  return (
    <TkTagInput
      tags={tags}
      onChange={onChange}
      placeholder={placeholder}
      removeLabel={(tag) => `${t("common.remove")} ${tag}`}
    />
  );
}
