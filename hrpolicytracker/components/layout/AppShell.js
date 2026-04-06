"use client";

import Link from "next/link";
import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import AssignmentTurnedInRoundedIcon from "@mui/icons-material/AssignmentTurnedInRounded";
import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import FactCheckRoundedIcon from "@mui/icons-material/FactCheckRounded";
import GavelRoundedIcon from "@mui/icons-material/GavelRounded";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import PolicyRoundedIcon from "@mui/icons-material/PolicyRounded";
import RuleRoundedIcon from "@mui/icons-material/RuleRounded";
import {
  AppBar,
  Box,
  Button,
  Chip,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import ProfileAvatar from "@/components/common/ProfileAvatar";
import ThemeModeToggle from "@/components/common/ThemeModeToggle";
import { useUiStore } from "@/lib/stores/useUiStore";

const drawerWidth = 304;
const shellBlue = "#0d1b2a";
const shellBlueDeep = "#0a1523";

const navigation = [
  {
    label: "Policies",
    href: "/policies",
    roles: ["EMPLOYEE", "MANAGER", "ADMIN", "HR", "LEGAL"],
    icon: <PolicyRoundedIcon />,
  },
  {
    label: "My acknowledgements",
    href: "/me/acknowledgements",
    roles: ["EMPLOYEE", "MANAGER"],
    icon: <AssignmentTurnedInRoundedIcon />,
  },
  {
    label: "Policy admin",
    href: "/admin/policies",
    roles: ["ADMIN", "HR", "LEGAL"],
    icon: <DescriptionRoundedIcon />,
  },
  {
    label: "Acknowledgements",
    href: "/admin/acknowledgements",
    roles: ["ADMIN", "HR", "MANAGER"],
    icon: <FactCheckRoundedIcon />,
  },
  {
    label: "Reviews",
    href: "/admin/reviews",
    roles: ["ADMIN", "HR", "LEGAL"],
    icon: <RuleRoundedIcon />,
  },
  {
    label: "Audit log",
    href: "/admin/audit",
    roles: ["ADMIN", "HR", "LEGAL"],
    icon: <HistoryRoundedIcon />,
  },
];

function matchesPath(pathname, href) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AppShell({ user, children }) {
  const pathname = usePathname();
  const mobileOpen = useUiStore((state) => state.mobileNavOpen);
  const setMobileNavOpen = useUiStore((state) => state.setMobileNavOpen);

  const items = useMemo(
    () => navigation.filter((item) => item.roles.includes(user.role)),
    [user.role]
  );
  const activeItem = items.find((item) => matchesPath(pathname, item.href));

  const drawerContent = (
    <Stack
      sx={{
        height: "100%",
        color: "#edf4ff",
        background:
          "radial-gradient(circle at top left, rgba(122,162,255,0.26), transparent 28%), linear-gradient(180deg, #0d1b2a 0%, #10233a 62%, #132946 100%)",
      }}
    >
      <Box sx={{ px: 3, pt: 3.5, pb: 2.5 }}>
        <Stack spacing={2.25}>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: 3,
                display: "grid",
                placeItems: "center",
                bgcolor: "rgba(255,255,255,0.1)",
                border: "1px solid rgba(255,255,255,0.12)",
              }}
            >
              <GavelRoundedIcon fontSize="small" />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ color: "inherit" }}>
                HR PolicyTracker
              </Typography>
              <Typography variant="body2" sx={{ color: "rgba(237,244,255,0.7)" }}>
                Governance workspace
              </Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip
              label={user.role}
              size="small"
              sx={{
                bgcolor: "rgba(255,255,255,0.14)",
                color: "inherit",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            />
            {user.department ? (
              <Chip
                label={user.department}
                size="small"
                sx={{
                  bgcolor: "rgba(255,255,255,0.08)",
                  color: "inherit",
                  border: "1px solid rgba(255,255,255,0.06)",
                }}
              />
            ) : null}
          </Stack>
          <Typography variant="body2" sx={{ color: "rgba(237,244,255,0.76)" }}>
            Centralized policy documents, review workflows, acknowledgements, and audit history.
          </Typography>
        </Stack>
      </Box>

      <List sx={{ px: 2, py: 1.5, flexGrow: 1 }}>
        {items.map((item) => {
          const isActive = matchesPath(pathname, item.href);

          return (
            <ListItemButton
              key={item.href}
              component={Link}
              href={item.href}
              selected={isActive}
              onClick={() => setMobileNavOpen(false)}
              sx={{
                mb: 1,
                px: 1.5,
                py: 1.35,
                borderRadius: 3.5,
                border: "1px solid",
                borderColor: isActive ? "rgba(122,162,255,0.48)" : "transparent",
                bgcolor: isActive ? "rgba(122,162,255,0.16)" : "transparent",
                color: isActive ? "#ffffff" : "rgba(237,244,255,0.82)",
                "&:hover": {
                  bgcolor: isActive ? "rgba(122,162,255,0.2)" : "rgba(255,255,255,0.06)",
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 40,
                  color: isActive ? "#9eb9ff" : "rgba(237,244,255,0.7)",
                }}
              >
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                secondary={isActive ? "Current section" : null}
                secondaryTypographyProps={{
                  component: "span",
                  sx: { color: "rgba(237,244,255,0.58)" },
                }}
              />
            </ListItemButton>
          );
        })}
      </List>

      <Box sx={{ p: 2.5, pt: 0 }}>
        <Box
          sx={{
            p: 2,
            borderRadius: 4,
            border: "1px solid rgba(255,255,255,0.08)",
            bgcolor: "rgba(255,255,255,0.06)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04)",
          }}
        >
          <Stack spacing={1.5}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <ProfileAvatar
                user={user}
                size={44}
                sx={{ bgcolor: "rgba(122,162,255,0.22)", color: "#ffffff" }}
              />
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle2" noWrap sx={{ color: "#ffffff" }}>
                  {user.name || user.email}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ color: "rgba(237,244,255,0.7)" }}
                  noWrap
                >
                  {user.email}
                </Typography>
              </Box>
            </Stack>
            <Button
              variant="outlined"
              startIcon={<LogoutRoundedIcon />}
              onClick={() => signOut({ callbackUrl: "/login" })}
              sx={{
                justifyContent: "flex-start",
                borderColor: "rgba(255,255,255,0.14)",
                color: "#ffffff",
                "&:hover": {
                  borderColor: "rgba(255,255,255,0.24)",
                  bgcolor: "rgba(255,255,255,0.06)",
                },
              }}
            >
              Sign out
            </Button>
          </Stack>
        </Box>
      </Box>
    </Stack>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          borderBottom: "1px solid",
          borderColor: "divider",
          backgroundColor: "rgba(8, 15, 28, 0.02)",
          backdropFilter: "blur(14px)",
        }}
      >
        <Toolbar sx={{ minHeight: 82, gap: 1.5 }}>
          <IconButton
            color="inherit"
            edge="start"
            onClick={() => setMobileNavOpen(true)}
            sx={{ display: { md: "none" } }}
          >
            <MenuRoundedIcon />
          </IconButton>
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography variant="body2" color="text.secondary">
              Secure policy operations
            </Typography>
            <Typography variant="h5" noWrap>
              {activeItem?.label || "Dashboard"}
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} alignItems="center">
            {user.department ? (
              <Chip
                label={user.department}
                variant="outlined"
                sx={{ display: { xs: "none", sm: "inline-flex" } }}
              />
            ) : null}
            <ThemeModeToggle />
            <ProfileAvatar user={user} size={42} />
          </Stack>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
        aria-label="sidebar navigation"
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileNavOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", md: "none" },
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
              borderRight: "1px solid rgba(255,255,255,0.06)",
              backgroundColor: shellBlue,
              color: "#edf4ff",
            },
          }}
        >
          {drawerContent}
        </Drawer>
        <Drawer
          variant="permanent"
          open
          sx={{
            display: { xs: "none", md: "block" },
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
              borderRight: "1px solid rgba(255,255,255,0.06)",
              backgroundColor: shellBlueDeep,
              color: "#edf4ff",
            },
          }}
        >
          {drawerContent}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          px: { xs: 2, md: 4 },
          py: { xs: 12, md: 13 },
        }}
      >
        {children}
      </Box>
    </Box>
  );
}