import { Avatar } from "@mui/material";

function getInitials(name, email) {
  const base = (name || email || "User").trim();
  const parts = base.split(/\s+/).filter(Boolean);

  if (!parts.length) {
    return "U";
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function ProfileAvatar({
  user,
  name,
  email,
  image,
  size = 40,
  sx,
}) {
  const resolvedName = user?.name || name;
  const resolvedEmail = user?.email || email;
  const resolvedImage = user?.image || image || undefined;

  return (
    <Avatar
      src={resolvedImage}
      alt={resolvedName || resolvedEmail || "User"}
      sx={{
        width: size,
        height: size,
        fontWeight: 700,
        bgcolor: "secondary.main",
        color: "secondary.contrastText",
        ...sx,
      }}
    >
      {getInitials(resolvedName, resolvedEmail)}
    </Avatar>
  );
}