
import { useAppSelector } from "../../store/hooks";
import { themes } from "../../theme/themes";

export function useAppTheme() {
  const mode = useAppSelector((state) => state.theme.mode);

  const theme = themes[mode];

  return {
    theme,
    mode,
    isDark: mode === "dark",
  };
}
