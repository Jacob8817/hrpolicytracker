"use client";

import { useEffect, useMemo, useState } from "react";
import createCache from "@emotion/cache";
import { CacheProvider } from "@emotion/react";
import { useServerInsertedHTML } from "next/navigation";
import { CssBaseline } from "@mui/material";
import {
  alpha,
  createTheme,
  responsiveFontSizes,
  ThemeProvider,
} from "@mui/material/styles";
import { useUiStore } from "@/lib/stores/useUiStore";

function buildTheme(mode) {
  const isDark = mode === "dark";
  const palette = {
    mode,
    primary: {
      main: isDark ? "#7aa2ff" : "#1f5eff",
      dark: isDark ? "#4a78ef" : "#1237b7",
      light: isDark ? "#b2c7ff" : "#6f99ff",
      contrastText: "#ffffff",
    },
    secondary: {
      main: isDark ? "#54c8a3" : "#0f9d72",
      dark: isDark ? "#2d8f71" : "#0a6f51",
      light: isDark ? "#89e0c1" : "#64c7a5",
      contrastText: isDark ? "#081b16" : "#ffffff",
    },
    background: {
      default: isDark ? "#09111f" : "#f4f7fb",
      paper: isDark ? "#101a2b" : "#ffffff",
    },
    text: {
      primary: isDark ? "#edf3ff" : "#0d1b2a",
      secondary: isDark ? "#98abc8" : "#5f6f85",
    },
    divider: isDark ? "rgba(130, 160, 210, 0.18)" : "rgba(20, 44, 78, 0.08)",
    warning: {
      main: "#d97706",
    },
    error: {
      main: "#d84a3a",
    },
    success: {
      main: isDark ? "#3bbf95" : "#0f9d72",
    },
  };

  return responsiveFontSizes(
    createTheme({
      palette,
      shape: {
        borderRadius: 22,
      },
      typography: {
        fontFamily: "var(--font-body), sans-serif",
        h1: {
          fontFamily: "var(--font-display), sans-serif",
          fontWeight: 700,
          letterSpacing: "-0.04em",
        },
        h2: {
          fontFamily: "var(--font-display), sans-serif",
          fontWeight: 700,
          letterSpacing: "-0.035em",
        },
        h3: {
          fontFamily: "var(--font-display), sans-serif",
          fontWeight: 700,
          letterSpacing: "-0.03em",
        },
        h4: {
          fontFamily: "var(--font-display), sans-serif",
          fontWeight: 700,
          letterSpacing: "-0.025em",
        },
        h5: {
          fontFamily: "var(--font-display), sans-serif",
          fontWeight: 700,
          letterSpacing: "-0.02em",
        },
        button: {
          fontWeight: 700,
          textTransform: "none",
          letterSpacing: "-0.01em",
        },
      },
      components: {
        MuiCssBaseline: {
          styleOverrides: {
            ":root": {
              colorScheme: mode,
            },
          },
        },
        MuiPaper: {
          styleOverrides: {
            root: {
              backgroundImage: "none",
            },
          },
        },
        MuiCard: {
          styleOverrides: {
            root: {
              position: "relative",
              overflow: "hidden",
              border: `1px solid ${palette.divider}`,
              background: isDark
                ? "linear-gradient(180deg, rgba(16,26,43,0.96), rgba(12,20,34,0.88))"
                : "linear-gradient(180deg, rgba(255,255,255,0.96), rgba(248,250,255,0.92))",
              boxShadow: isDark
                ? "0 22px 56px rgba(0, 0, 0, 0.34)"
                : "0 20px 50px rgba(18, 55, 96, 0.08)",
              backdropFilter: "blur(14px)",
            },
          },
        },
        MuiButton: {
          defaultProps: {
            disableElevation: true,
          },
          styleOverrides: {
            root: {
              borderRadius: 16,
              paddingInline: 18,
            },
            contained: {
              boxShadow: isDark
                ? "0 10px 30px rgba(122, 162, 255, 0.24)"
                : "0 12px 30px rgba(31, 94, 255, 0.2)",
            },
          },
        },
        MuiChip: {
          styleOverrides: {
            root: {
              borderRadius: 999,
              fontWeight: 700,
            },
          },
        },
        MuiTextField: {
          defaultProps: {
            variant: "outlined",
          },
        },
        MuiOutlinedInput: {
          styleOverrides: {
            root: {
              borderRadius: 18,
              backgroundColor: isDark
                ? alpha("#d9e6ff", 0.03)
                : alpha("#f7f9fc", 0.84),
            },
          },
        },
        MuiTableCell: {
          styleOverrides: {
            head: {
              fontWeight: 700,
              color: palette.text.primary,
              borderBottomColor: palette.divider,
            },
            root: {
              borderBottomColor: palette.divider,
            },
          },
        },
        MuiListItemButton: {
          styleOverrides: {
            root: {
              borderRadius: 18,
            },
          },
        },
      },
    })
  );
}

export default function ThemeRegistry({ children }) {
  const colorMode = useUiStore((state) => state.colorMode);
  const [{ cache, flush }] = useState(() => {
    const emotionCache = createCache({ key: "mui" });
    emotionCache.compat = true;

    const prevInsert = emotionCache.insert;
    let inserted = [];

    emotionCache.insert = (...args) => {
      const serialized = args[1];

      if (emotionCache.inserted[serialized.name] === undefined) {
        inserted.push(serialized.name);
      }

      return prevInsert(...args);
    };

    const flushInserted = () => {
      const previouslyInserted = inserted;
      inserted = [];
      return previouslyInserted;
    };

    return {
      cache: emotionCache,
      flush: flushInserted,
    };
  });
  const theme = useMemo(() => buildTheme(colorMode), [colorMode]);

  useEffect(() => {
    document.documentElement.setAttribute("data-color-mode", colorMode);
  }, [colorMode]);

  useServerInsertedHTML(() => {
    const names = flush();

    if (!names.length) {
      return null;
    }

    let styles = "";

    for (const name of names) {
      styles += cache.inserted[name];
    }

    return (
      <style
        data-emotion={`${cache.key} ${names.join(" ")}`}
        dangerouslySetInnerHTML={{ __html: styles }}
      />
    );
  });

  return (
    <CacheProvider value={cache}>
      <ThemeProvider theme={theme}>
        <CssBaseline enableColorScheme />
        {children}
      </ThemeProvider>
    </CacheProvider>
  );
}